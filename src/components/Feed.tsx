/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { MessageSquare, Heart, Share2, Send, Plus, X, Users } from "lucide-react";
import { collection, addDoc, serverTimestamp, query, orderBy, limit } from "firebase/firestore";
import { useCollection } from "react-firebase-hooks/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import { Post, Community } from "../types";
import { formatDate } from "../lib/utils";

const CATEGORIES = [
  "Engineering",
  "Product",
  "Marketing",
  "Design",
  "Data",
  "Sales",
  "HR",
];

export default function Feed() {
  const [selectedCommunity, setSelectedCommunity] = useState("General");
  const [newPost, setNewPost] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: "", description: "", category: "Engineering" });

  const postsQuery = query(
    collection(db, "posts"), 
    orderBy("createdAt", "desc"),
    limit(50)
  );

  const communitiesQuery = query(collection(db, "communities"), orderBy("name", "asc"));
  const [communitiesSnapshot] = useCollection(communitiesQuery);
  const groups = communitiesSnapshot?.docs.map(doc => ({ id: doc.id, ...doc.data() } as Community)) || [];

  const [postsSnapshot, loading] = useCollection(postsQuery);
  const posts = postsSnapshot?.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim() || !auth.currentUser || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "posts"), {
        authorId: auth.currentUser.uid,
        authorName: auth.currentUser.displayName || "Anonymous",
        authorPhoto: auth.currentUser.photoURL,
        content: newPost.trim(),
        communityId: selectedCommunity,
        createdAt: serverTimestamp(),
        likes: 0,
      });
      setNewPost("");
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "posts");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newGroup.name) return;

    try {
      await addDoc(collection(db, "communities"), {
        ...newGroup,
        memberCount: 1,
        createdBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      setIsCreatingGroup(false);
      setSelectedCommunity(newGroup.name);
      setNewGroup({ name: "", description: "", category: "Engineering" });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "communities");
    }
  };

  const filteredPosts = posts?.filter(
    p => p.communityId === selectedCommunity || selectedCommunity === "General"
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
        <button
          onClick={() => setSelectedCommunity("General")}
          className={`px-4 py-2 rounded-full whitespace-nowrap text-xs font-bold transition-all ${
            selectedCommunity === "General" 
              ? "bg-brand text-white shadow-lg shadow-brand/20" 
              : "bg-white text-zinc-500 hover:text-zinc-900 border border-zinc-100"
          }`}
        >
          Global Feed
        </button>
        {groups.map((group) => (
          <button
            key={group.id}
            onClick={() => setSelectedCommunity(group.name)}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-xs font-bold transition-all ${
              selectedCommunity === group.name 
                ? "bg-brand text-white shadow-lg shadow-brand/20" 
                : "bg-white text-zinc-500 hover:text-zinc-900 border border-zinc-100"
            }`}
          >
            {group.name}
          </button>
        ))}
        <button
          onClick={() => setIsCreatingGroup(true)}
          className="px-4 py-2 rounded-full whitespace-nowrap text-xs font-bold bg-zinc-900 text-white flex items-center gap-1 hover:bg-zinc-800 transition-all ml-2"
        >
          <Plus className="w-3 h-3" />
          Create Group
        </button>
      </div>

      <div className="bento-card p-6">
        <form onSubmit={handlePost}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-zinc-900">
              {selectedCommunity === "General" ? "Main Discussion" : selectedCommunity}
            </h3>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
              Post to {selectedCommunity}
            </span>
          </div>
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder={`Share an insight with ${selectedCommunity}...`}
            className="w-full p-0 bg-transparent outline-none resize-none min-h-[80px] text-zinc-600 text-sm leading-relaxed placeholder:text-zinc-300"
          />
          <div className="flex justify-end items-center mt-4 pt-4 border-t border-zinc-50">
            <button
              disabled={!newPost.trim() || isSubmitting}
              className="bg-brand text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-brand-dark disabled:opacity-50 transition-all flex items-center gap-2"
            >
              Share Insight
            </button>
          </div>
        </form>
      </div>

      <AnimatePresence>
        {isCreatingGroup && (
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white p-8 rounded-[2rem] shadow-2xl max-w-sm w-full relative"
            >
              <button 
                onClick={() => setIsCreatingGroup(false)}
                className="absolute top-6 right-6 text-zinc-400 hover:text-zinc-900"
              >
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold mb-6">Create New Forum</h2>
              <form onSubmit={handleCreateGroup} className="space-y-4">
                <input 
                  required
                  placeholder="Group Name (e.g. AI Researchers)"
                  className="w-full p-4 bg-zinc-50 rounded-2xl outline-none focus:ring-2 focus:ring-brand/10 font-medium text-sm"
                  value={newGroup.name}
                  onChange={e => setNewGroup({...newGroup, name: e.target.value})}
                />
                <select 
                  className="w-full p-4 bg-zinc-50 rounded-2xl outline-none focus:ring-2 focus:ring-brand/10 font-medium text-sm appearance-none"
                  value={newGroup.category}
                  onChange={e => setNewGroup({...newGroup, category: e.target.value})}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <textarea 
                  placeholder="What is this group for?"
                  className="w-full p-4 bg-zinc-50 rounded-2xl outline-none focus:ring-2 focus:ring-brand/10 font-medium text-sm h-24 resize-none"
                  value={newGroup.description}
                  onChange={e => setNewGroup({...newGroup, description: e.target.value})}
                />
                <button className="w-full bg-brand text-white py-4 rounded-2xl font-bold hover:bg-brand-dark transition-all">
                  Launch Group
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts?.length === 0 ? (
            <div className="text-center py-12 text-zinc-400 font-medium bento-card">
              No discussions yet. Start the conversation!
            </div>
          ) : (
            filteredPosts?.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bento-card p-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <img 
                    src={post.authorPhoto || `https://ui-avatars.com/api/?name=${post.authorName}`} 
                    alt={post.authorName}
                    className="w-6 h-6 rounded-full bg-zinc-100"
                  />
                  <span className="text-xs font-bold text-zinc-900">{post.authorName}</span>
                  <span className="text-xs text-zinc-400">• {formatDate(post.createdAt)}</span>
                  {post.communityId !== "General" && (
                    <span className="text-[9px] font-black uppercase text-brand bg-brand-light px-1.5 py-0.5 rounded ml-auto">
                      {post.communityId}
                    </span>
                  )}
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-wrap">
                  {post.content}
                </p>
                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-zinc-50 text-zinc-400 font-bold text-[10px] uppercase tracking-wider">
                  <button className="flex items-center gap-1.5 hover:text-brand transition-colors">
                    <Heart className="w-3.5 h-3.5" />
                    {post.likes || 0} Likes
                  </button>
                  <button className="flex items-center gap-1.5 hover:text-brand transition-colors">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Reply
                  </button>
                  <button className="flex items-center gap-1.5 hover:text-brand transition-colors ml-auto">
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
    </div>
  );
}


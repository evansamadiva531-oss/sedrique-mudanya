/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Briefcase, Plus, X, ExternalLink, ThumbsUp, Edit3 } from "lucide-react";
import { doc, updateDoc, getDoc, arrayUnion } from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { UserProfile, Project } from "../types";
import { motion } from "motion/react";

export default function Profile({ userId }: { userId: string }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const isOwnProfile = auth.currentUser?.uid === userId;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const docRef = doc(db, "users", userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile({ id: docSnap.id, ...docSnap.data() } as any);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [userId]);

  const handleUpdateProfile = async (updates: Partial<UserProfile>) => {
    if (!isOwnProfile) return;
    try {
      await updateDoc(doc(db, "users", userId), updates);
      setProfile(prev => prev ? { ...prev, ...updates } : null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const addSkill = () => {
    if (!newSkill.trim() || profile?.skills?.includes(newSkill.trim())) return;
    const updatedSkills = [...(profile?.skills || []), newSkill.trim()];
    handleUpdateProfile({ skills: updatedSkills });
    setNewSkill("");
  };

  const removeSkill = (skill: string) => {
    const updatedSkills = profile?.skills?.filter(s => s !== skill) || [];
    handleUpdateProfile({ skills: updatedSkills });
  };

  const endorse = async (skill: string) => {
    if (isOwnProfile || !auth.currentUser) return;
    try {
      const endorsement = {
        fromId: auth.currentUser.uid,
        fromName: auth.currentUser.displayName || "Anonymous",
        skill
      };
      await updateDoc(doc(db, "users", userId), {
        endorsements: arrayUnion(endorsement)
      });
      setProfile(prev => ({
        ...prev!,
        endorsements: [...(prev?.endorsements || []), endorsement]
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${userId}`);
    }
  };

  if (loading) return <div className="animate-pulse flex justify-center py-20"><div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" /></div>;
  if (!profile) return <div className="text-center py-20 text-zinc-500 font-medium">Profile not found</div>;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Card */}
      <div className="bento-card p-10 flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
        <img src={profile.photoURL} className="w-32 h-32 rounded-[2.5rem] bg-zinc-100 object-cover border-4 border-white shadow-xl" alt="" />
        <div className="flex-1">
          <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{profile.displayName}</h1>
            {isOwnProfile && (
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="p-2 bg-zinc-50 rounded-xl text-zinc-400 hover:text-brand transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
          </div>
          <p className="text-zinc-500 font-bold mb-4">{profile.jobTitle || "Professional at SYNC"}</p>
          <p className="text-zinc-600 leading-relaxed max-w-lg mx-auto md:mx-0">
            {profile.bio || "Building the future of professional networking."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Skills & Endorsements */}
        <div className="md:col-span-1 space-y-6">
          <div className="bento-card p-6">
            <h3 className="font-bold text-sm mb-6 flex items-center justify-between uppercase tracking-widest text-zinc-400">
              Expertise
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills?.map(skill => (
                <div key={skill} className="flex items-center gap-2 bg-zinc-50 px-3 py-2 rounded-xl group">
                  <span className="text-xs font-bold text-zinc-900">{skill}</span>
                  <div className="flex items-center gap-1 ml-2">
                    <button 
                      onClick={() => endorse(skill)}
                      disabled={isOwnProfile}
                      className="text-brand hover:scale-110 transition-transform disabled:opacity-50"
                    >
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <span className="text-[10px] font-bold text-zinc-400">
                      {profile.endorsements?.filter(e => e.skill === skill).length || 0}
                    </span>
                  </div>
                  {isOwnProfile && (
                    <button onClick={() => removeSkill(skill)} className="text-zinc-300 hover:text-red-500 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
              {isOwnProfile && (
                <div className="flex w-full mt-4 gap-2">
                  <input 
                    value={newSkill}
                    onChange={e => setNewSkill(e.target.value)}
                    placeholder="Add skill..."
                    className="flex-1 text-xs p-2 bg-zinc-50 border-none rounded-lg outline-none"
                    onKeyDown={e => e.key === "Enter" && addSkill()}
                  />
                  <button onClick={addSkill} className="bg-brand text-white p-2 rounded-lg">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Projects */}
        <div className="md:col-span-2 space-y-6">
          <div className="bento-card p-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-lg text-zinc-900 tracking-tight">Key Projects</h3>
              <Plus className="w-5 h-5 text-zinc-300" />
            </div>
            <div className="space-y-6">
              {profile.projects?.length === 0 ? (
                <p className="text-zinc-400 text-sm italic">No projects showcased yet.</p>
              ) : (
                profile.projects?.map(project => (
                  <div key={project.id} className="group p-4 bg-zinc-50 hover:bg-zinc-100 rounded-2xl transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-zinc-900">{project.name}</h4>
                      {project.link && (
                        <a href={project.link} target="_blank" rel="noreferrer" className="text-brand">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm text-zinc-500 leading-relaxed">{project.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

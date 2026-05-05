/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Briefcase, MapPin, Clock, Search, Plus, X } from "lucide-react";
import { collection, addDoc, serverTimestamp, query, orderBy } from "firebase/firestore";
import { useCollection } from "react-firebase-hooks/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { motion } from "motion/react";
import { Job } from "../types";
import { formatDate } from "../lib/utils";

export default function JobBoard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [industryFilter, setIndustryFilter] = useState("All Industries");
  const [expFilter, setExpFilter] = useState("All Levels");
  const [isAdding, setIsAdding] = useState(false);
  const [newJob, setNewJob] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
    type: "Full-time" as Job["type"],
    industry: "Tech",
    experienceLevel: "Mid" as Job["experienceLevel"],
  });

  const jobsQuery = query(collection(db, "jobs"), orderBy("createdAt", "desc"));
  const [jobsSnapshot, loading] = useCollection(jobsQuery);
  const jobs = jobsSnapshot?.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));

  const handleAddJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      await addDoc(collection(db, "jobs"), {
        ...newJob,
        postedBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      setIsAdding(false);
      setNewJob({ 
        title: "", 
        company: "", 
        location: "", 
        description: "", 
        type: "Full-time",
        industry: "Tech",
        experienceLevel: "Mid"
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "jobs");
    }
  };

  const filteredJobs = jobs?.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesIndustry = industryFilter === "All Industries" || job.industry === industryFilter;
    const matchesExp = expFilter === "All Levels" || job.experienceLevel === expFilter;

    return matchesSearch && matchesIndustry && matchesExp;
  });

  const industries = ["All Industries", "Tech", "Finance", "Healthcare", "Design", "Marketing", "Sales", "HR"];
  const expLevels = ["All Levels", "Entry", "Mid", "Senior", "Executive"];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-end gap-6">
        <div>
          <div className="text-brand text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Marketplace</div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">Career Paths</h1>
          <p className="text-zinc-500 text-sm mt-2 font-medium">Find high-impact roles matching your expertise.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-brand text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-brand-dark transition-all font-bold text-sm shadow-xl shadow-brand/20"
        >
          <Plus className="w-4 h-4" />
          List Opening
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1 relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
          <input 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search roles..."
            className="w-full pl-14 pr-6 py-4 bento-card outline-none focus:ring-2 focus:ring-brand/10 transition-all font-medium text-sm placeholder:text-zinc-300"
          />
        </div>
        <select 
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value)}
          className="bento-card px-6 py-4 outline-none focus:ring-2 focus:ring-brand/10 text-sm font-medium appearance-none bg-white cursor-pointer"
        >
          {industries.map(i => <option key={i} value={i}>{i}</option>)}
        </select>
        <select 
          value={expFilter}
          onChange={(e) => setExpFilter(e.target.value)}
          className="bento-card px-6 py-4 outline-none focus:ring-2 focus:ring-brand/10 text-sm font-medium appearance-none bg-white cursor-pointer"
        >
          {expLevels.map(e => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredJobs?.length === 0 ? (
            <div className="col-span-full text-center py-12 bento-card">
              <p className="text-zinc-400 font-medium">No open positions found matching your criteria.</p>
            </div>
          ) : (
            filteredJobs?.map((job) => (
              <motion.div 
                key={job.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bento-card p-8 group hover:border-brand/40 transition-all cursor-pointer flex flex-col items-start gap-4"
              >
                <div className="flex justify-between items-start w-full">
                  <div>
                    <div className="flex gap-2 mb-2">
                      <span className="text-[9px] font-black uppercase tracking-widest text-brand bg-brand-light px-2 py-0.5 rounded">{job.type}</span>
                      <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded">{job.experienceLevel}</span>
                    </div>
                    <h3 className="font-bold text-xl text-zinc-900 group-hover:text-brand transition-colors leading-tight">{job.title}</h3>
                    <div className="text-sm font-bold text-zinc-500 mt-1">{job.company} • {job.location}</div>
                  </div>
                  <div className="bg-zinc-50 text-brand p-2 rounded-xl group-hover:bg-brand group-hover:text-white transition-colors">
                    <Briefcase className="w-5 h-5" />
                  </div>
                </div>
                
                <p className="text-zinc-500 text-sm leading-relaxed line-clamp-3 my-2">
                  {job.description}
                </p>

                <div className="mt-auto flex items-center justify-between w-full pt-4 border-t border-zinc-50">
                  <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-tighter">Posted {formatDate(job.createdAt)}</span>
                  <button className="text-sm font-bold text-brand hover:underline">Apply Now</button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {isAdding && (
        <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-[2.5rem] p-10 max-w-lg w-full shadow-2xl relative"
          >
            <button 
              onClick={() => setIsAdding(false)}
              className="absolute right-8 top-8 text-zinc-400 hover:text-zinc-900 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold tracking-tight mb-8">Post Opportunity</h2>
            <form onSubmit={handleAddJob} className="space-y-4">
              <input 
                required
                placeholder="Job Title"
                value={newJob.title}
                onChange={e => setNewJob({...newJob, title: e.target.value})}
                className="w-full p-4 bg-zinc-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand/10 transition-all font-medium"
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  required
                  placeholder="Company Name"
                  value={newJob.company}
                  onChange={e => setNewJob({...newJob, company: e.target.value})}
                  className="w-full p-4 bg-zinc-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand/10 transition-all font-medium"
                />
                <input 
                  required
                  placeholder="Location"
                  value={newJob.location}
                  onChange={e => setNewJob({...newJob, location: e.target.value})}
                  className="w-full p-4 bg-zinc-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand/10 transition-all font-medium"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <select 
                  value={newJob.type}
                  onChange={e => setNewJob({...newJob, type: e.target.value as Job["type"]})}
                  className="w-full p-4 bg-zinc-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand/10 transition-all font-medium appearance-none"
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Remote</option>
                </select>
                <select 
                  value={newJob.industry}
                  onChange={e => setNewJob({...newJob, industry: e.target.value})}
                  className="w-full p-4 bg-zinc-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand/10 transition-all font-medium appearance-none"
                >
                  {industries.filter(i => i !== "All Industries").map(i => <option key={i} value={i}>{i}</option>)}
                </select>
                <select 
                  value={newJob.experienceLevel}
                  onChange={e => setNewJob({...newJob, experienceLevel: e.target.value as Job["experienceLevel"]})}
                  className="w-full p-4 bg-zinc-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand/10 transition-all font-medium appearance-none"
                >
                  {expLevels.filter(e => e !== "All Levels").map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <textarea 
                required
                placeholder="Describe the role..."
                value={newJob.description}
                onChange={e => setNewJob({...newJob, description: e.target.value})}
                className="w-full p-4 bg-zinc-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-brand/10 transition-all font-medium h-32 resize-none"
              />
              <button 
                type="submit"
                className="w-full bg-brand text-white py-5 rounded-2xl font-bold hover:bg-brand-dark transition-all shadow-xl shadow-brand/20 mt-4"
              >
                Publish Listing
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}


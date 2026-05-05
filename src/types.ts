/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Project {
  id: string;
  name: string;
  description: string;
  link?: string;
}

export interface Endorsement {
  fromId: string;
  fromName: string;
  skill: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  jobTitle?: string;
  bio?: string;
  skills?: string[];
  projects?: Project[];
  endorsements?: Endorsement[];
  createdAt: string;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  category: string;
  createdBy: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto?: string;
  content: string;
  communityId: string;
  createdAt: string;
  likes: number;
  repliesCount?: number;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  postedBy: string;
  createdAt: string;
  type: "Full-time" | "Part-time" | "Contract" | "Remote";
  industry?: string;
  experienceLevel?: "Entry" | "Mid" | "Senior" | "Executive";
}

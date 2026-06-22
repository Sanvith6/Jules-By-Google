"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, MessageSquare, Network, Folder, Wrench, Search as SearchIcon, Loader2 } from 'lucide-react';
import { fetchUserProfile, getRecommendations } from '@/lib/api';

export default function SkillsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);

  useEffect(() => {
    fetchUserProfile('demo-user-123')
      .then(data => setProfile(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleGetRecommendations = async () => {
    setRecLoading(true);
    try {
      const data = await getRecommendations('demo-user-123');
      setRecommendations(data.recommendations);
    } catch (e) {
      console.error(e);
    } finally {
      setRecLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-64 bg-white border-r flex flex-col hidden md:flex">
        <div className="p-4 border-b">
          <Link href="/" className="text-xl font-bold text-blue-600">DevOps Copilot</Link>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <LayoutDashboard size={20} /> Dashboard
          </Link>
          <Link href="/chat" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <MessageSquare size={20} /> Chat
          </Link>
          <Link href="/graph" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <Network size={20} /> Knowledge Graph
          </Link>
          <Link href="/projects" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <Folder size={20} /> Projects
          </Link>
          <Link href="/skills" className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-700 font-medium">
            <Wrench size={20} /> Skills & Tools
          </Link>
          <Link href="/search" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <SearchIcon size={20} /> Semantic Search
          </Link>
        </nav>
      </div>
      <div className="flex-1 p-8 overflow-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Skills & Tools</h2>

        {loading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="animate-spin text-blue-600" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
                <h3 className="font-semibold text-lg text-gray-800 mb-4 border-b pb-2">Tracked Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {profile?.skills?.length ? profile.skills.map((s: string, i: number) => (
                    <span key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full text-sm">{s}</span>
                  )) : <span className="text-gray-400 text-sm italic">No skills tracked yet.</span>}
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="font-semibold text-lg text-gray-800 mb-4 border-b pb-2">Tool Preferences</h3>
                <div className="flex flex-wrap gap-2">
                  {profile?.preferences?.length ? profile.preferences.map((p: string, i: number) => (
                    <span key={i} className="bg-violet-50 text-violet-700 border border-violet-200 px-3 py-1 rounded-full text-sm">{p}</span>
                  )) : <span className="text-gray-400 text-sm italic">No preferences tracked yet.</span>}
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl shadow-sm border border-blue-100 p-6 flex flex-col h-fit">
              <h3 className="font-semibold text-lg text-blue-900 mb-2">AI Recommendation Engine</h3>
              <p className="text-sm text-blue-700 mb-6">Ask your Copilot to analyze your profile and suggest the next best tools or concepts to learn.</p>

              {!recommendations ? (
                <button
                  onClick={handleGetRecommendations}
                  disabled={recLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg flex items-center justify-center transition-colors"
                >
                  {recLoading ? <Loader2 size={18} className="animate-spin mr-2" /> : null}
                  Generate Recommendations
                </button>
              ) : (
                <div className="bg-white p-4 rounded-lg border shadow-sm text-sm text-gray-800 whitespace-pre-wrap">
                  {recommendations}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, MessageSquare, Network, Folder, Wrench, Search as SearchIcon, AlertTriangle, Loader2 } from 'lucide-react';
import { reportIncident } from '@/lib/api';

export default function ProjectsPage() {
  const [form, setForm] = useState({ title: '', rootCause: '', resolution: '', lessonLearned: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMsg('');
    try {
      await reportIncident(form.title, form.rootCause, form.resolution, form.lessonLearned);
      setSuccessMsg('Incident successfully added to the Knowledge Graph!');
      setForm({ title: '', rootCause: '', resolution: '', lessonLearned: '' });
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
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
          <Link href="/projects" className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 text-blue-700 font-medium">
            <Folder size={20} /> Projects
          </Link>
          <Link href="/skills" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <Wrench size={20} /> Skills & Tools
          </Link>
          <Link href="/search" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-gray-700">
            <SearchIcon size={20} /> Semantic Search
          </Link>
        </nav>
      </div>
      <div className="flex-1 p-8 overflow-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Projects & Incidents</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <div className="bg-white rounded-xl shadow-sm border p-6 text-center text-gray-500 flex items-center justify-center min-h-[300px]">
              Active Projects tracking is fully automated by the Copilot through chat.
           </div>

           <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-semibold text-lg text-red-700 flex items-center gap-2 mb-4 border-b border-red-100 pb-2">
                 <AlertTriangle size={20} /> Report Post-Mortem Incident
              </h3>
              <p className="text-sm text-gray-500 mb-6">Store outage data to allow Copilot to recall past fixes during future incidents.</p>

              {successMsg && <div className="mb-4 p-3 bg-green-50 text-green-700 border border-green-200 rounded text-sm">{successMsg}</div>}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Incident Title</label>
                  <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full p-2 border rounded-md" placeholder="e.g. Prod DB Connection Pool Exhaustion" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Root Cause</label>
                  <input required value={form.rootCause} onChange={e => setForm({...form, rootCause: e.target.value})} className="w-full p-2 border rounded-md" placeholder="e.g. Unclosed connections in new worker service" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Resolution</label>
                  <input required value={form.resolution} onChange={e => setForm({...form, resolution: e.target.value})} className="w-full p-2 border rounded-md" placeholder="e.g. Restarted workers, added connection auto-close" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Learned</label>
                  <textarea required value={form.lessonLearned} onChange={e => setForm({...form, lessonLearned: e.target.value})} className="w-full p-2 border rounded-md h-24" placeholder="Always wrap DB calls in context managers in worker nodes." />
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-md font-medium transition-colors flex justify-center items-center">
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : 'Log Incident to Knowledge Base'}
                </button>
              </form>
           </div>
        </div>
      </div>
    </div>
  );
}

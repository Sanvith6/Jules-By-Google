"use client";

import React, { useEffect, useState } from 'react';
import { Calendar, GitCommit, Wrench, AlertTriangle, BookOpen } from 'lucide-react';
import { fetchGraphData } from '@/lib/api';

interface TimelineEvent {
  id: string;
  type: string;
  label: string;
  date: string;
  importance: number;
}

export default function MemoryTimeline({ userId }: { userId: string }) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);

  useEffect(() => {
    const loadTimeline = async () => {
      try {
        const data = await fetchGraphData(userId);

        const timeline: TimelineEvent[] = [];

        data.nodes.forEach((node: any) => {
          if (node.type !== 'User' && node.data?.created_at) {
             timeline.push({
               id: node.id,
               type: node.type,
               label: node.label,
               date: node.data.created_at,
               importance: node.data.importance || 5
             });
          }
        });

        timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setEvents(timeline);
      } catch (error) {
        console.error("Error loading timeline data:", error);
      }
    };
    loadTimeline();
  }, [userId]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'Skill': return <BookOpen size={16} className="text-emerald-500" />;
      case 'Project': return <GitCommit size={16} className="text-amber-500" />;
      case 'Tool': return <Wrench size={16} className="text-violet-500" />;
      case 'Incident': return <AlertTriangle size={16} className="text-red-500" />;
      default: return <Calendar size={16} className="text-blue-500" />;
    }
  };

  if (events.length === 0) {
    return <div className="text-gray-500 text-sm italic p-4">No events in timeline yet.</div>;
  }

  return (
    <div className="relative border-l-2 border-gray-200 ml-3 mt-4 space-y-6">
      {events.map((event) => (
        <div key={event.id} className="relative pl-6">
          <div className="absolute -left-2.5 top-1 bg-white border-2 border-gray-200 rounded-full w-5 h-5 flex items-center justify-center">
             <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          </div>
          <div className="flex items-center gap-2 mb-1">
             <span className="text-xs text-gray-500 font-medium bg-gray-100 px-2 py-0.5 rounded-full flex items-center gap-1">
               {getIcon(event.type)}
               {event.type}
             </span>
             <span className="text-xs text-gray-400">
               {new Date(event.date).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
             </span>
          </div>
          <p className={`text-gray-800 ${event.importance > 7 ? 'font-semibold' : 'font-normal'}`}>
            {event.type === 'Skill' ? `Learned ` : event.type === 'Project' ? `Started ` : `Interacted with `}
            &quot;{event.label}&quot;
          </p>
        </div>
      ))}
    </div>
  );
}

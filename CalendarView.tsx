import React, { useState } from 'react';
import { Calendar, Plus, Clock, MapPin, ExternalLink, X, AlertCircle } from 'lucide-react';
import { Event } from '../types';

interface CalendarViewProps {
  events: Event[];
  activeProfile: any;
  onPostEvent: (event: Partial<Event>) => Promise<boolean>;
}

export default function CalendarView({ events, activeProfile, onPostEvent }: CalendarViewProps) {
  const [showModal, setShowModal] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [category, setCategory] = useState('Networking');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !organizer || !date || !time || !location || !description) {
      setFormError('Please fill in all mandatory fields.');
      return;
    }
    setFormError('');
    setSubmitting(true);

    const success = await onPostEvent({
      title,
      organizer,
      date,
      time,
      location,
      description,
      link: link || 'https://ubix.ug',
      category
    });

    if (success) {
      setTitle('');
      setOrganizer('');
      setDate('');
      setTime('');
      setLocation('');
      setDescription('');
      setLink('');
      setShowModal(false);
    } else {
      setFormError('Failed to publish event. Please try again.');
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-6" id="calendar-tab">
      
      {/* Calendar Header */}
      <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="font-extrabold text-lg text-gray-950 tracking-tight">National Business & Innovation Calendar</h2>
          <p className="text-xs text-gray-500">Track and publish sector assemblies, venture demo days, and trade networking masterclasses across Uganda.</p>
        </div>

        {activeProfile ? (
          <button
            onClick={() => setShowModal(true)}
            id="btn-publish-event"
            className="bg-emerald-900 hover:bg-emerald-950 text-white px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md shadow-emerald-900/10"
          >
            <Plus className="w-4 h-4" /> Publish Ecosystem Event
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200 p-3 rounded-lg text-xs leading-none">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Select/Register Profile workspace above to publish events.</span>
          </div>
        )}
      </div>

      {/* Events Agenda Timeline */}
      <div className="space-y-4">
        {events.map((e) => (
          <div key={e.id} className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:border-gray-200 transition-colors grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            {/* Date Badge */}
            <div className="md:col-span-2 text-center md:border-r border-gray-100 md:pr-6 space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 font-mono uppercase tracking-widest bg-emerald-50 px-2 py-1 rounded">
                {e.category}
              </span>
              <span className="block text-xl font-extrabold text-gray-950 tracking-tight mt-1">{e.date}</span>
              <span className="text-[10px] font-bold text-gray-400 font-mono block uppercase">{e.time}</span>
            </div>

            {/* Event Description */}
            <div className="md:col-span-8 space-y-2">
              <h3 className="font-extrabold text-base text-gray-950 leading-tight">{e.title}</h3>
              <p className="text-xs text-gray-400 font-mono">Organized by: <span className="text-gray-700 font-bold">{e.organizer}</span></p>
              <p className="text-xs text-gray-600 leading-relaxed">{e.description}</p>
              
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-gray-500 pt-1">
                <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gray-400" /> {e.location}</span>
              </div>
            </div>

            {/* Event CTAs */}
            <div className="md:col-span-2 text-right">
              <a 
                href={e.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 hover:underline border border-emerald-100 bg-emerald-50/10 px-3.5 py-2 rounded-lg transition-colors"
              >
                Registration Desk <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>
        ))}
      </div>

      {/* Add Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white border border-gray-100 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="font-black text-base text-gray-950">Publish National Ecosystem Event</h3>
                <p className="text-xs text-gray-500">List an upcoming networking, pitch, summit, or professional workshop.</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="p-1.5 border border-gray-200 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto space-y-4">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> {formError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Event Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Northern Uganda Agri-SME Trade Fair"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Host Organization *</label>
                  <input
                    type="text"
                    required
                    value={organizer}
                    onChange={e => setOrganizer(e.target.value)}
                    placeholder="e.g. Nile Venture Partners"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700 bg-gray-50"
                  >
                    <option value="Networking">Networking Event</option>
                    <option value="Pitch">Venture Pitching Session</option>
                    <option value="Workshop">Capacity Workshop</option>
                    <option value="Exhibition">Trade Exhibition</option>
                    <option value="Summit">Ecosystem Summit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">Event Date *</label>
                  <input
                    type="text"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    placeholder="e.g. August 28, 2026"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 block">EAT Time Frame *</label>
                  <input
                    type="text"
                    required
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    placeholder="e.g. 14:00 - 18:00 EAT"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Venue / Location *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. Imperial Royale Hotel, Kampala"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Registration Link</label>
                <input
                  type="url"
                  value={link}
                  onChange={e => setLink(e.target.value)}
                  placeholder="e.g. https://eventbrite.com/your-event"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 block">Event Summary *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Summarize the agenda, topics covered, target guests, and what organizers expect to achieve."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-700"
                ></textarea>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-900 hover:bg-emerald-950 text-white font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider transition-colors"
                >
                  {submitting ? 'Publishing...' : 'Publish Ecosystem Event'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

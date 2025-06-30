'use client';

import React, { useState } from 'react';

const TaskDetail = () => {
  const [description, setDescription] = useState('');
  const [comment, setComment] = useState('');

  const userAvatar = "https://storage.googleapis.com/a1aa/image/5ec5d009-ec7e-478e-3dee-bcdd111f6d15.jpg";
  const userEmail = "harshvardhan@touchtek.in";

  return (
    <div>
 
      {/* Main content */}
      <div className="flex flex-col md:flex-row flex-grow overflow-hidden">
        {/* Left content */}
        <div className="flex-grow px-6 py-4 overflow-y-auto">
          <h2 className="font-bold text-lg mb-4">djdjdjdj</h2>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex items-center gap-3">
              <i className="fas fa-user-friends text-gray-400 w-5"></i>
              <span className="w-28">Assignee</span>
              <img 
                src={userAvatar}
                alt="User avatar with short black hair and light skin tone" 
                className="w-5 h-5 rounded-full"
                width="20"
                height="20"
              />
              <span>{userEmail}</span>
            </div>
            <div className="flex items-center gap-3">
              <i className="fas fa-calendar-alt text-gray-400 w-5"></i>
              <span className="w-28">Dates</span>
              <span>27 Jun</span>
            </div>
            <div className="flex items-center gap-3">
              <i className="fas fa-folder-open text-gray-400 w-5"></i>
              <span className="w-28">Projects</span>
              <span className="text-gray-400 cursor-pointer hover:underline">Add projects</span>
            </div>
            <div className="flex items-center gap-3">
              <i className="fas fa-clock text-gray-400 w-5"></i>
              <span className="w-28">Estimated Time</span>
              <span>0h</span>
            </div>
            <div className="flex items-center gap-3">
              <i className="far fa-clock text-gray-400 w-5"></i>
              <span className="w-28">Actual Time</span>
              <span>0h</span>
              <button className="ml-2 flex items-center gap-1 bg-gray-100 text-gray-600 text-xs rounded-md px-2 py-1">
                <i className="fas fa-play text-teal-500"></i>
                Start Timer
              </button>
            </div>
            <div className="flex items-center gap-2 text-gray-600 cursor-pointer text-sm">
              <i className="fas fa-plus"></i>
              <span>Add subtask</span>
            </div>
          </div>
          <div className="mt-6 text-xs text-gray-600 font-semibold">Description</div>
          <textarea 
            className="w-full mt-1 text-sm text-gray-400 resize-none border-0 focus:ring-0 focus:outline-none" 
            placeholder="Write task description..." 
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>
      </div>

      {/* Bottom section */}
      <div className="border-t border-gray-200 ">
        <div className="flex border-b border-gray-300 text-sm font-semibold text-gray-700">
          <button className="py-3 px-4 border-b-2 border-transparent hover:border-gray-400">
            All Activities
          </button>
          <button className="py-3 px-4 border-b-2 border-blue-700 text-black">
            Comments
          </button>
        </div>
        <div className="p-4 overflow-y-auto max-h-48">
          <div className="flex gap-3">
            <img 
              src={userAvatar}
              alt="User avatar with short black hair and light skin tone" 
              className="w-6 h-6 rounded-full"
              width="24"
              height="24"
            />
            <div className="text-sm">
              <div className="font-bold text-gray-900 leading-none">
                {userEmail}
                <span className="font-normal text-gray-500 ml-2">Today 10:35 PM</span>
              </div>
              <div>hello</div>
            </div>
          </div>
        </div>
      </div>

      {/* Comment input */}
      <div className="border-t border-gray-200 px-6 py-3">
        <input 
          type="text"
          className="w-full text-sm text-gray-400 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500" 
          placeholder="Comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
    </div>
  );
};

export default TaskDetail; 
import React, { useState } from 'react';

const NotificationMain = ({ activeChannel, messages }) => {
  // State for navigation tabs
  const [activeTab, setActiveTab] = useState('notifications');
  const [activeSubTab, setActiveSubTab] = useState('all');

  const channelInfo = {
    tasks: {
      title: '#Tasks',
      description: 'Task updates and notifications',
      memberCount: 245
    },
    birthdays: {
      title: '#Birthdays',
      description: 'Birthday celebrations and wishes',
      memberCount: 430
    },
    announcements: {
      title: 'Announcements',
      description: 'Important announcements and updates',
      memberCount: 512
    }
  };

  const currentChannel = channelInfo[activeChannel] || channelInfo.tasks;

  // Filter messages based on active channel
  // const filteredMessages = messages.filter(msg => msg.channel === activeChannel || msg.isDateDivider);

  return (
    <div className="flex-1 flex flex-col border-r border-gray-200 px-6 py-4 space-y-6 text-sm text-[#334155]">
      {/* Top Tabs */}
      <nav className="flex space-x-6 border-b border-gray-300 pb-3 text-sm font-semibold text-[#1e293b]">
        <button 
          onClick={() => setActiveTab('notifications')}
          className={`pb-1 transition-colors duration-200 ${
            activeTab === 'notifications' 
              ? 'border-b-2 border-black bg-gray-50 px-3 py-1 rounded-t-md' 
              : 'text-gray-600 font-normal hover:text-[#1e293b] hover:bg-gray-50 px-3 py-1 rounded-md'
          }`}
        >
          Notifications
        </button>
        <button 
          onClick={() => setActiveTab('activity')}
          className={`pb-1 transition-colors duration-200 ${
            activeTab === 'activity' 
              ? 'border-b-2 border-black bg-gray-50 px-3 py-1 rounded-t-md' 
              : 'text-gray-600 font-normal hover:text-[#1e293b] hover:bg-gray-50 px-3 py-1 rounded-md'
          }`}
        >
          All activity
        </button>
        <button 
          onClick={() => setActiveTab('archive')}
          className={`pb-1 transition-colors duration-200 ${
            activeTab === 'archive' 
              ? 'border-b-2 border-black bg-gray-50 px-3 py-1 rounded-t-md' 
              : 'text-gray-600 font-normal hover:text-[#1e293b] hover:bg-gray-50 px-3 py-1 rounded-md'
          }`}
        >
          Archive
        </button>
      </nav>

      {/* Sub Tabs */}
      <div className="flex items-center space-x-6 border-b border-gray-300 mt-3 pb-3 text-xs text-gray-600">
        <button 
          onClick={() => setActiveSubTab('all')}
          className={`font-normal transition-colors duration-200 ${
            activeSubTab === 'all' 
              ? 'bg-[#e0e7ff] text-[#4338ca] rounded px-3 py-1' 
              : 'text-[#1e293b] hover:underline hover:bg-gray-100 px-3 py-1 rounded'
          }`}
        >
          All
        </button>
        <button 
          onClick={() => setActiveSubTab('assigned')}
          className={`font-normal transition-colors duration-200 ${
            activeSubTab === 'assigned' 
              ? 'bg-[#e0e7ff] text-[#4338ca] rounded px-3 py-1' 
              : 'text-[#1e293b] hover:underline hover:bg-gray-100 px-3 py-1 rounded'
          }`}
        >
          Assigned to me
        </button>
        <button 
          onClick={() => setActiveSubTab('created')}
          className={`font-normal transition-colors duration-200 ${
            activeSubTab === 'created' 
              ? 'bg-[#e0e7ff] text-[#4338ca] rounded px-3 py-1' 
              : 'text-[#1e293b] hover:underline hover:bg-gray-100 px-3 py-1 rounded'
          }`}
        >
          Created by me
        </button>
        <button 
          onClick={() => setActiveSubTab('mentioned')}
          className={`font-normal transition-colors duration-200 ${
            activeSubTab === 'mentioned' 
              ? 'bg-[#e0e7ff] text-[#4338ca] rounded px-3 py-1' 
              : 'text-[#1e293b] hover:underline hover:bg-gray-100 px-3 py-1 rounded'
          }`}
        >
          @Mentioned
        </button>
        <div className="flex-grow"></div>
        <button className="flex items-center space-x-1 text-gray-600 hover:underline text-xs hover:bg-gray-100 px-2 py-1 rounded transition-colors duration-200">
          <svg aria-hidden="true" className="w-3 h-3" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
          <span>Unarchive all</span>
        </button>
      </div>

      {/* Notification Card */}


      {messages?.map((message, index) => (
        <div className="mt-6 bg-[#f8fafc] rounded-md border border-gray-200 p-5">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-2 text-gray-500 text-xs">
              <i className="far fa-clock"></i>
              <span>Task</span>
          </div>
          <button className="flex items-center space-x-1 border border-gray-300 rounded-md px-3 py-1 text-xs text-gray-700 hover:bg-gray-100 transition-colors duration-200" type="button">
            <i className="far fa-folder-open"></i>
            <span>Unarchive</span>
          </button>
        </div>
        <h3 className="mt-2 font-bold text-xs text-[#1e293b] leading-tight uppercase">
          NEW ECONOMY CABLE DESIGN READY KARNI HAI
        </h3>
        <div className="mt-2 text-[10px] text-gray-600 space-y-1 leading-tight">
          <p>
            <strong>pdmkarmabir@touchtek.in</strong>
            created this task
            <span className="ml-1 text-[9px] text-[#94a3b8]">
              Last Wed, July 2, 2025 12:42 PM
            </span>
          </p>
          <p>
            <strong>pdmkarmabir@touchtek.in</strong>
            changed task name.
            <button className="text-[9px] text-[#4338ca] underline ml-1 hover:text-[#3730a3] transition-colors duration-200">
              Show Difference
            </button>
            <span className="ml-1 text-[9px] text-[#94a3b8]">
              Last Wed, July 2, 2025 12:44 PM
            </span>
          </p>
          <p>
            <strong>Neeraj Goel</strong>
            changed record start date
            <span> set start date: Last Thu, July 3, 2025</span>
            <span className="ml-1 text-[9px] text-[#94a3b8]">
              Last Thu, July 3, 2025 3:59 PM
            </span>
          </p>
          <p>
            <strong>Neeraj Goel</strong>
            changed record due date
            <span> set due date to Last Sun, July 6, 2025</span>
            <span className="ml-1 text-[9px] text-[#94a3b8]">
              Last Thu, July 3, 2025 3:59 PM
            </span>
          </p>
        </div>
        
        {/* Comments */}
        <div className="mt-4 space-y-4">
          {/* Comment 1 */}
          <div className="flex items-start space-x-3">
            <img 
              alt="Profile picture of pdmkarmabir@touchtek.in, a person with short hair and beard" 
              className="w-6 h-6 rounded-full object-cover" 
              height="24" 
              src="https://storage.googleapis.com/a1aa/image/c03fca43-9c61-41ee-8478-c73086c8529c.jpg" 
              width="24"
            />
            <div className="text-[10px] text-gray-600 flex-1">
              <p>
                <strong className="text-[11px] text-[#1e293b]">
                  pdmkarmabir@touchtek.in
                </strong>
                <span className="ml-2 text-[9px] text-[#94a3b8]">
                  Last Thu, July 3, 2025 4:02 PM
                </span>
              </p>
              <p className="text-[11px] font-semibold text-[#1e293b] mt-1 leading-tight">
                OK
              </p>
            </div>
          </div>
          
          {/* Comment 2 */}
          <div className="flex items-start space-x-3">
            <img 
              alt="Profile picture of Neeraj Goel, a person with short hair and glasses" 
              className="w-6 h-6 rounded-full object-cover" 
              height="24" 
              src="https://storage.googleapis.com/a1aa/image/f0e44fa4-b36b-43de-3420-a1757cf2b791.jpg" 
              width="24"
            />
            <div className="text-[10px] text-gray-600 flex-1">
              <p>
                <strong className="text-[11px] text-[#1e293b]">
                  Neeraj Goel
                </strong>
                <span className="ml-2 text-[9px] text-[#94a3b8]">
                  Last Sat, July 5, 2025 3:45 PM
                </span>
              </p>
              <p className="text-[11px] font-semibold text-[#1e293b] mt-1 leading-tight">
                KAB TAK READY HOGA SHOW ME DEISGN
              </p>
            </div>
          </div>
          
          {/* Comment 3 */}
          <div className="flex items-start space-x-3">
            <img 
              alt="Profile picture of Neeraj Goel, a person with short hair and glasses" 
              className="w-6 h-6 rounded-full object-cover" 
              height="24" 
              src="https://storage.googleapis.com/a1aa/image/f0e44fa4-b36b-43de-3420-a1757cf2b791.jpg" 
              width="24"
            />
            <div className="text-[10px] text-gray-600 flex-1">
              <p>
                <strong className="text-[11px] text-[#1e293b]">
                  Neeraj Goel
                </strong>
                <span className="ml-2 text-[9px] text-[#94a3b8]">
                  Last Sat, July 5, 2025 3:45 PM
                </span>
              </p>
              <p className="text-[11px] font-semibold text-[#1e293b] mt-1 leading-tight">
                ALSO ATTACHED PROOF
              </p>
            </div>
          </div>
        </div>
      </div>
      ))}
    </div>
  );
};

export default NotificationMain;
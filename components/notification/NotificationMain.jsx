import React from 'react';
import {NotificationBirthdayMessage,NotificationTaskMessage} from './NotificationMessage';
import { Input } from "@/components/ui/input";


const NotificationMain = ({ activeChannel, messages }) => {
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
  const filteredMessages = messages.filter(msg => msg.channel === activeChannel || msg.isDateDivider);

  return (
    <main className="flex-1 flex flex-col border-r border-gray-200">
      <header className="flex items-center justify-between px-6 py-3 border-b border-gray-200 select-none">
        <div className="flex items-center space-x-2 text-sm font-semibold text-gray-900">
          <i className="fas fa-hashtag"></i>
          <span>{currentChannel.title}</span>
          <span className="text-gray-400 font-normal italic ml-2 text-xs">
            {currentChannel.description}
          </span>
        </div>
      </header>

      <section className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-rounded-md px-6 py-4 space-y-6 text-sm text-[#334155]">
        {filteredMessages.length > 0 ? (
          filteredMessages.map((message, index) => (
            <React.Fragment key={index}>
              {message.isDateDivider ? (
                <div className="text-center text-xs text-gray-400 font-semibold select-none">
                  {message.content}
                </div>
              ) : (


                message?.channel === "birthdays" ? <NotificationBirthdayMessage {...message} /> : message?.channel === "tasks" ? <NotificationTaskMessage {...message} /> :<></>
       
              )}
            </React.Fragment>
          ))
        ) : (
          <div className="text-center text-gray-400 mt-8">
            No messages in this channel yet
          </div>
        )}
      </section>
    </main>
  );
};

export default NotificationMain; 
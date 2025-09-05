/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useRef, useEffect } from 'react';
// FIX: Corrected import paths for services and types.
import { addMessageToInquiry } from '../services/geminiService';
// FIX: Added User to import from types.
import { Inquiry, InquiryChatMessage, User } from '../types';
// FIX: Updated icon import path to resolve module conflict.
import { PaperAirplaneIcon } from './icons/index';

interface ChatPaneProps {
    inquiry: Inquiry;
    onMessageSent: (updatedInquiry: Inquiry) => void;
    // FIX: Added user prop to pass for authentication context.
    user: User;
}

const ChatPane: React.FC<ChatPaneProps> = ({ inquiry, onMessageSent, user }) => {
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [inquiry.chatHistory]);
    
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || isSending) return;

        setIsSending(true);
        try {
            const message: Omit<InquiryChatMessage, 'timestamp'> = {
                sender: user.permissions.canAccessArtistDashboard ? 'artist' : 'client',
                content: newMessage,
            };
            // FIX: Pass the user object to addMessageToInquiry.
            const updatedInquiry = await addMessageToInquiry(inquiry.id, message, user);
            onMessageSent(updatedInquiry);
            setNewMessage('');
        } catch (err) {
            alert('Failed to send message. Please try again.');
            console.error(err);
        } finally {
            setIsSending(false);
        }
    };
    
    return (
        <div className="flex flex-col h-full bg-gray-900/50">
            <div className="flex-grow p-4 space-y-4 overflow-y-auto">
                {inquiry.chatHistory.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.sender === 'artist' ? 'justify-end' : ''}`}>
                        {msg.sender === 'client' && <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center flex-shrink-0 text-gray-300 font-bold">{inquiry.clientName[0]}</div>}
                        <div className={`max-w-md p-3 rounded-xl ${msg.sender === 'artist' ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                            <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                            <p className="text-xs opacity-60 text-right mt-1">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-gray-700/50 bg-gray-900">
                <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-grow bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                        disabled={isSending}
                    />
                    <button
                        type="submit"
                        disabled={isSending || !newMessage.trim()}
                        className="p-3 bg-amber-500 rounded-lg text-gray-900 transition-colors hover:bg-amber-400 disabled:bg-gray-600 disabled:cursor-not-allowed"
                        aria-label="Send message"
                    >
                        <PaperAirplaneIcon className="w-6 h-6"/>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatPane;

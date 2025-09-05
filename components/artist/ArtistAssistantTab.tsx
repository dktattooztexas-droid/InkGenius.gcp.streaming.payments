/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { marked } from "https://esm.sh/marked@4.0.12";
import { runArtistAgent, getAssistantFollowUp } from '../../services/geminiService';
import Spinner from '../Spinner';
import { SparklesIcon, PaperAirplaneIcon } from '../icons/index';
import { AgentThought, AgentReport, AgentAction, ArtistTabId, ChatMessage } from '../../types';

interface ArtistAssistantTabProps {
    artistId: string;
    onNavigate: (tabId: ArtistTabId) => void;
    // FIX: Changed inquiryId type from number to string.
    onSelectInquiry: (inquiryId: string) => void;
}

const ArtistAssistantTab: React.FC<ArtistAssistantTabProps> = ({ artistId, onNavigate, onSelectInquiry }) => {
    const [thoughts, setThoughts] = useState<AgentThought[]>([]);
    const [report, setReport] = useState<AgentReport | null>(null);
    const [rawBriefing, setRawBriefing] = useState<string>('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Follow-up chat state
    const [followUpQuestion, setFollowUpQuestion] = useState('');
    const [conversationHistory, setConversationHistory] = useState<ChatMessage[]>([]);
    const [isAnswering, setIsAnswering] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const getInsights = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setThoughts([]);
        setReport(null);
        setRawBriefing('');
        setConversationHistory([]);
        
        try {
            const agentReport = await runArtistAgent(artistId, (thought) => {
                setThoughts(prev => [...prev, thought]);
            });

            setRawBriefing(agentReport.briefing);
            const htmlContent = await marked.parse(agentReport.briefing);
            setReport({ ...agentReport, briefing: htmlContent });

        } catch (err) {
            const message = err instanceof Error ? err.message : "An unknown error occurred.";
            setError(`Failed to get insights from AI Assistant: ${message}`);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [artistId]);

    useEffect(() => {
        getInsights();
    }, [getInsights]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversationHistory, isAnswering]);
    
     const handleAction = (action: AgentAction) => {
        switch (action.type) {
            case 'NAVIGATE_TO_TAB':
                if (action.data.tabId) {
                    onNavigate(action.data.tabId as ArtistTabId);
                }
                break;
            case 'VIEW_INQUIRY_DETAIL':
                if (action.data.inquiryId) {
                    onSelectInquiry(action.data.inquiryId);
                }
                break;
            default:
                console.warn('Unknown action type:', action.type);
        }
    };

    const handleSendFollowUp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!followUpQuestion.trim() || !rawBriefing || isAnswering) return;

        const newHistory: ChatMessage[] = [...conversationHistory, { role: 'user', content: followUpQuestion }];
        setConversationHistory(newHistory);
        const question = followUpQuestion;
        setFollowUpQuestion('');
        setIsAnswering(true);

        try {
            const answer = await getAssistantFollowUp(rawBriefing, question);
            setConversationHistory(prev => [...prev, { role: 'assistant', content: answer }]);
        } catch (err) {
            setConversationHistory(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error trying to answer that." }]);
        } finally {
            setIsAnswering(false);
        }
    };

    const getAgentIcon = (agentName: string) => {
        if(agentName.includes("Manager")) return "🤖";
        if(agentName.includes("Prioritizer")) return "✉️";
        if(agentName.includes("Financial")) return "💰";
        if(agentName.includes("Profile")) return "👤";
        if(agentName.includes("Reporting")) return "📝";
        return "⚙️";
    }

    const renderContent = () => {
        if (isLoading && thoughts.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center text-center p-16">
                    <Spinner />
                    <p className="mt-4 text-gray-400">Your agent is analyzing your business data...</p>
                </div>
            );
        }

        if (error) {
            return <p className="text-red-400 text-center">{error}</p>;
        }

        return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                     <div>
                        <h3 className="text-lg font-semibold text-gray-300 mb-4">Your Daily Briefing</h3>
                        {report ? (
                            <div className="space-y-6">
                                <div 
                                    className="prose prose-invert prose-headings:text-amber-400 prose-headings:font-bold prose-a:text-indigo-400 hover:prose-a:text-indigo-300 prose-strong:text-gray-100 max-w-none bg-gray-900/30 p-4 rounded-lg"
                                    dangerouslySetInnerHTML={{ __html: report.briefing }}
                                />
                                {report.actions && report.actions.length > 0 && (
                                    <div className="flex flex-wrap gap-3">
                                        {report.actions.map((action, index) => (
                                            <button
                                                key={index}
                                                onClick={() => handleAction(action)}
                                                className="bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 px-4 rounded-lg transition-colors shadow-md"
                                            >
                                                {action.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-gray-500">Awaiting final report from your agent...</p>
                        )}
                    </div>
                     {report && (
                         <div className="pt-6 border-t border-gray-700/50">
                            <h3 className="text-lg font-semibold text-gray-300 mb-4">Follow-up Conversation</h3>
                            <div className="bg-gray-900/30 p-4 rounded-lg flex flex-col h-96">
                                <div className="flex-grow space-y-4 overflow-y-auto pr-2">
                                    {conversationHistory.map((msg, index) => (
                                        <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                            {msg.role === 'assistant' && <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-amber-400"/></div>}
                                            <div className={`max-w-md p-3 rounded-xl ${msg.role === 'user' ? 'bg-gray-700 text-gray-200' : 'bg-gray-800 text-gray-300'}`}>
                                                <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                                            </div>
                                        </div>
                                    ))}
                                    {isAnswering && (
                                         <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-amber-400"/></div>
                                            <div className="p-3 rounded-xl bg-gray-800 flex items-center gap-2">
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                                            </div>
                                        </div>
                                    )}
                                    <div ref={chatEndRef} />
                                </div>
                                <form onSubmit={handleSendFollowUp} className="flex-shrink-0 pt-4 flex items-center gap-3">
                                    <input
                                        type="text"
                                        value={followUpQuestion}
                                        onChange={(e) => setFollowUpQuestion(e.target.value)}
                                        placeholder="Ask a question about the briefing..."
                                        className="flex-grow bg-gray-800 border border-gray-600 text-gray-200 rounded-lg p-3 text-base focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
                                        disabled={isAnswering}
                                    />
                                    <button
                                        type="submit"
                                        disabled={isAnswering || !followUpQuestion.trim()}
                                        className="p-3 bg-amber-500 rounded-lg text-gray-900 transition-colors hover:bg-amber-400 disabled:bg-gray-600 disabled:cursor-not-allowed"
                                        aria-label="Send message"
                                    >
                                        <PaperAirplaneIcon className="w-6 h-6"/>
                                    </button>
                                </form>
                            </div>
                         </div>
                    )}
                </div>
                <div className="lg:col-span-1 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-300">Agent Thought Process</h3>
                    <div className="bg-black/20 p-4 rounded-lg max-h-[500px] lg:max-h-full overflow-y-auto space-y-3">
                        {thoughts.map((thought, index) => (
                             <div key={`${thought.timestamp}-${index}`} className="text-xs font-mono">
                                 <div className="flex items-center gap-2">
                                     <span title={thought.agentName}>{getAgentIcon(thought.agentName)}</span>
                                     <span className="font-bold text-cyan-400">{thought.agentName}:</span>
                                 </div>
                                 <p className={`pl-6 ${thought.type === 'error' ? 'text-red-400' : 'text-gray-400'}`}>{thought.content}</p>
                            </div>
                        ))}
                        {isLoading && <p className="text-xs font-mono text-yellow-400 animate-pulse">Thinking...</p>}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="animate-fade-in space-y-8 p-4 sm:p-8">
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-2xl font-bold text-amber-400 flex items-center gap-2">
                        <SparklesIcon className="w-6 h-6" />
                        Your AI Business Manager
                    </h2>
                    <p className="text-gray-400">Your AI-powered daily briefing and to-do list.</p>
                </div>
                <button
                    onClick={getInsights}
                    disabled={isLoading}
                    className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                >
                    {isLoading ? 'Analyzing...' : 'Re-Analyze My Business'}
                </button>
            </div>
            
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-6">
                {renderContent()}
            </div>
        </div>
    );
};

export default ArtistAssistantTab;

import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface Message {
    id: number;
    sender_id: number;
    receiver_id: number;
    message: string;
    created_at: string;
}

export default function Chat() {
    const { auth } = usePage().props as any;
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const adminId = 1; // Assuming admin user has ID 1

    useEffect(() => {
        if (auth.user) {
            fetchMessages();

            const interval = setInterval(() => {
                fetchMessages();
            }, 3000); // Refresh every 3 seconds

            return () => clearInterval(interval);
        }
    }, [auth.user]);

    const fetchMessages = async () => {
        if (!auth.user) return;

        try {
            const response = await fetch(`/api/chat/${adminId}`, {
                headers: {
                    'Accept': 'application/json',
                },
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setMessages(data);
        } catch (err) {
            console.error("Failed to fetch messages:", err);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !auth.user) return;

        try {
            const response = await fetch(`/api/chat/${adminId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({ message: newMessage }),
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setMessages((prevMessages) => [...prevMessages, data]);
            setNewMessage('');
            fetchMessages();
        } catch (err) {
            console.error("Failed to send message:", err);
        }
    };

    return (
        <>
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <h1 className="mb-8 text-center text-3xl font-bold">Chat with Admin</h1>
                <div className="flex flex-col h-[600px] border rounded-lg">
                    <div className="flex-grow p-4 overflow-y-auto">
                        {messages.length === 0 ? (
                            <p className="text-center text-gray-500">No messages yet.</p>
                        ) : (
                            messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex ${message.sender_id === auth.user.id ? 'justify-end' : 'justify-start'}`}>
                                    <div
                                        className={`max-w-xs lg:max-w-md p-2 my-1 rounded-lg ${
                                            message.sender_id === auth.user.id
                                                ? 'bg-blue-500 text-white'
                                                : 'bg-gray-200 text-gray-800'
                                        }`}>
                                        {message.message}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="p-4 border-t">
                        <form onSubmit={handleSendMessage} className="flex space-x-2">
                            <Input
                                type="text"
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                className="flex-grow"
                            />
                            <Button type="submit">Send</Button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}

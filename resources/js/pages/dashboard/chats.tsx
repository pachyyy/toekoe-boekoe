import AppLayout from '@/layouts/app-layout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BreadcrumbItem } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface User {
    id: number;
    name: string;
}

interface Message {
    id: number;
    sender_id: number;
    receiver_id: number;
    message: string;
    created_at: string;
}

export default function AdminChat() {
    const { auth } = usePage().props as any;
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch('/api/admin/chats/users', {
                headers: {
                    'Accept': 'application/json',
                },
                credentials: 'include',
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setUsers(data);
        } catch (err) {
            console.error("Failed to fetch users:", err);
        }
    };

    const fetchMessages = async (user: User) => {
        try {
            const response = await fetch(`/api/admin/chats/${user.id}`, {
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

    const handleSelectUser = (user: User) => {
        setSelectedUser(user);
        fetchMessages(user);
    };

    useEffect(() => {
        if (selectedUser) {
            const interval = setInterval(() => {
                fetchMessages(selectedUser);
            }, 3000); // Refresh every 3 seconds

            return () => clearInterval(interval);
        }
    }, [selectedUser]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser) return;

        try {
            const response = await fetch(`/api/admin/chats/${selectedUser.id}`, {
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
            if (selectedUser) {
                fetchMessages(selectedUser);
            }
        } catch (err) {
            console.error("Failed to send message:", err);
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
            {
                title: "User's Chats",
                href: '/dashboard/chats',
            },
        ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex h-[80vh]">
                <div className="w-1/3 border-r">
                    <h2 className="p-4 text-lg font-semibold border-b">Users</h2>
                    <ul className="overflow-y-auto">
                        {users.map((user) => (
                            <li
                                key={user.id}
                                className={`p-4 cursor-pointer hover:bg-neutral-900 ${selectedUser?.id === user.id ? 'bg-neutral-900' : ''}`}
                                onClick={() => handleSelectUser(user)}>
                                {user.name}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="flex flex-col w-2/3">
                    <div className="flex-grow p-4 overflow-y-auto">
                        {selectedUser ? (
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
                        ) : (
                            <p className="text-center text-gray-500">Select a user to start chatting.</p>
                        )}
                    </div>
                    <div className="p-4 border-t">
                        <form onSubmit={handleSendMessage} className="flex space-x-2">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                className="flex-grow p-2 border rounded"
                                disabled={!selectedUser}
                            />
                            <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded" disabled={!selectedUser}>
                                Send
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

'use client';

import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Ellipsis } from "lucide-react";
import { useState, useEffect } from "react";

import AddUserModal from "@/components/AddUserModal"; // Placeholder for now
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";

export default function ShowUsers() {
    const [users, setUsers] = useState([]);
    const [openDropdownId, setOpenDropdownId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null); // Add error state

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await fetch("/api/users"); // Assuming /api/users is the endpoint
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setUsers(data);
        } catch (error) {
            console.error("Failed to fetch users:", error);
            setError("Failed to fetch users.");
        }
    };

    const toggleDropdown = (id: any) => {
        setOpenDropdownId(openDropdownId === id ? null : id);
    };

    const handleDelete = async (id: any) => {
        try {
            const response = await fetch(`/api/users/${id}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            fetchData();
            setOpenDropdownId(null);
        } catch (err) {
            console.error("Failed to delete user:", err);
            setError("Failed to delete user.");
        }
    };

    const handleToggleAdmin = async (id: any, is_admin: boolean) => {
        try {
            const response = await fetch(`/api/admin/users/${id}/toggle-admin`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({ is_admin: !is_admin }),
                credentials: 'include',
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            fetchData();
            setOpenDropdownId(null);
        } catch (err) {
            console.error("Failed to toggle admin status:", err);
            setError("Failed to toggle admin status.");
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
            {
                title: "Users",
                href: '/dashboard/users',
            },
        ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex justify-center align-center px-2">
                <h1 className="text-3xl font-bold">User List</h1>
                <div className="absolute z-10 right-2 ">
                    <Button className="cursor-pointer" onClick={() => setIsModalOpen(true)}>
                        Add User
                    </Button>
                </div>
                {isModalOpen && (
                    <AddUserModal
                        onClose={() => setIsModalOpen(false)}
                        onUserAdded={() => {
                            fetchData();
                            setIsModalOpen(false);
                        }}
                    />
                )}
            </div>

            {error && <div className="text-red-500 text-center mt-4">{error}</div>}

            <Table className="w-full p-2">
                <TableCaption>A list of the users</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-md">Name</TableHead>
                        <TableHead className="w-md">Email</TableHead>
                        <TableHead className="w-xs">Admin</TableHead>
                        <TableHead className="">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user: any) => (
                        <TableRow key={user.id}>
                            <TableCell>{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{user.is_admin ? 'Yes' : 'No'}</TableCell>
                            <TableCell className="overflow-visible">
                                <div className="relative">
                                    <Button
                                        className="bg-neutral-900 hover:bg-neutral-700 cursor-pointer"
                                        onClick={() => toggleDropdown(user.id)}
                                    >
                                        <Ellipsis className="text-white hover:text-gray-500" />
                                    </Button>
                                    {openDropdownId === user.id && (
                                        <div className="absolute right-0 mt-2 w-48 bg-neutral-900 rounded-md shadow-lg z-50">
                                            <Button
                                                onClick={() =>
                                                    handleDelete(user.id)
                                                }
                                                className="block w-full text-left px-4 py-2 text-sm bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
                                            >
                                                Delete
                                            </Button>
                                            <Button
                                                onClick={() =>
                                                    handleToggleAdmin(user.id, user.is_admin)
                                                }
                                                className="block w-full text-left px-4 py-2 text-sm bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
                                            >
                                                {user.is_admin ? 'Revoke Admin' : 'Make Admin'}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </AppLayout>
    );
}

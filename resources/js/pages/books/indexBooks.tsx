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

import AddBookModal from "@/components/AddBookModal";
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";
import { Link } from "@inertiajs/react";

export default function ShowBooks() {
    // define datatype for table
    // type Books = {
    //     title: string
    //     description: string
    //     category: number
    //     stock: number
    //     price: number
    // }

    // const data: Books[] = []

    const [posts, setPosts] = useState([]);
    const [openDropdownId, setOpenDropdownId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null); // Add error state

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await fetch("/api/books");
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setPosts(data);
        } catch (error) {
            console.error("Failed to fetch books:", error);
            setError("Failed to fetch books.");
        }
    };

    const toggleDropdown = (id: any) => {
        setOpenDropdownId(openDropdownId === id ? null : id);
    };

    const handleDelete = async (id: any) => {
        try {
            const response = await fetch(`/api/books/${id}`, {
                method: 'DELETE',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                credentials: 'include',
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            fetchData();
            setOpenDropdownId(null);
        } catch (err) {
            console.error("Failed to delete book:", err);
            setError("Failed to delete book.");
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
            {
                title: "Books",
                href: '/dashboard/books',
            },
        ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex justify-center align-center px-2">
                <h1 className="text-3xl font-bold">Book List</h1>
                <div className="absolute z-10 right-2 ">
                    <Button className="cursor-pointer" onClick={() => setIsModalOpen(true)}>
                        Add Book
                    </Button>
                </div>
                {isModalOpen && (
                    <AddBookModal
                        onClose={() => setIsModalOpen(false)}
                        onBookAdded={() => {
                            fetchData();
                            setIsModalOpen(false);
                        }}
                    />
                )}
            </div>

            {error && <div className="text-red-500 text-center mt-4">{error}</div>}

            <Table className="w-full p-2">
                <TableCaption>A list of the books</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">Title</TableHead>
                        <TableHead className="w-md">Description</TableHead>
                        <TableHead className="w-xs">Category</TableHead>
                        <TableHead className="w-xs">Stock</TableHead>
                        <TableHead className="w-xs">Price</TableHead>
                        <TableHead className="">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {posts.map((post: any) => (
                        <TableRow key={post.id}>
                            <TableCell>{post.title}</TableCell>
                            <TableCell>{post.description}</TableCell>
                            <TableCell>{post.category ? post.category.name : 'N/A'}</TableCell>
                            <TableCell>{post.stock}</TableCell>
                            <TableCell>{post.price}</TableCell>
                            <TableCell className="overflow-visible">
                                <div className="relative">
                                    <Button
                                        className="bg-neutral-900 hover:bg-neutral-700 cursor-pointer"
                                        onClick={() => toggleDropdown(post.id)}
                                    >
                                        <Ellipsis className="text-white hover:text-gray-500" />
                                    </Button>
                                    {openDropdownId === post.id && (
                                        <div className="absolute right-0 mt-2 w-48 bg-neutral-900 rounded-md shadow-lg z-50">
                                            <Link
                                                href={`/dashboard/books/update/${post.id}`}
                                                className="block px-4 py-2 text-sm text-white hover:bg-neutral-800 cursor-pointer rounded-md"
                                            >
                                                Update
                                            </Link>
                                            <Button
                                                onClick={() =>
                                                    handleDelete(post.id)
                                                }
                                                className="block w-full text-left px-4 py-2 text-sm bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
                                            >
                                                Delete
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

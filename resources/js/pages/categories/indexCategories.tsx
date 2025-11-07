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
import { Link } from "@inertiajs/react";

import AddCategoryModal from "@/components/AddCategoryModal"; // Placeholder for now
import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";

export default function ShowCategories() {
    const [categories, setCategories] = useState([]);
    const [openDropdownId, setOpenDropdownId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null); // Add error state

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await fetch("/api/categories"); // Assuming /api/categories is the endpoint
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setCategories(data);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
            setError("Failed to fetch categories.");
        }
    };

    const toggleDropdown = (id: any) => {
        setOpenDropdownId(openDropdownId === id ? null : id);
    };

    const handleDelete = async (id: any) => {
        try {
            const response = await fetch(`/api/categories/${id}`, {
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
            console.error("Failed to delete category:", err);
            setError("Failed to delete category.");
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
            {
                title: "Categories",
                href: '/dashboard/categories',
            },
        ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex justify-center align-center px-2">
                <h1 className="text-3xl font-bold">Category List</h1>
                <div className="absolute z-10 right-2 ">
                    <Button className="cursor-pointer" onClick={() => setIsModalOpen(true)}>
                        Add Category
                    </Button>
                </div>
                {isModalOpen && (
                    <AddCategoryModal
                        onClose={() => setIsModalOpen(false)}
                        onCategoryAdded={() => {
                            fetchData();
                            setIsModalOpen(false);
                        }}
                    />
                )}
            </div>

            {error && <div className="text-red-500 text-center mt-4">{error}</div>}

            <Table className="w-full p-2">
                <TableCaption>A list of the categories</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-xs">Name</TableHead>
                        <TableHead className="md">Description</TableHead>
                        <TableHead className="">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {categories.map((category: any) => (
                        <TableRow key={category.id}>
                            <TableCell>{category.name}</TableCell>
                            <TableCell>{category.description}</TableCell>
                            <TableCell className="overflow-visible">
                                <div className="relative">
                                    <Button
                                        className="bg-neutral-900 hover:bg-neutral-700 cursor-pointer"
                                        onClick={() => toggleDropdown(category.id)}
                                    >
                                        <Ellipsis className="text-white hover:text-gray-500" />
                                    </Button>
                                    {openDropdownId === category.id && (
                                        <div className="absolute right-0 mt-2 w-48 bg-neutral-900 rounded-md shadow-lg z-50">
                                            <Link
                                                href={`/dashboard/categories/update/${category.id}`}
                                                className="block px-4 py-2 text-sm text-white hover:bg-neutral-800 cursor-pointer rounded-md"
                                            >
                                                Update
                                            </Link>
                                            <Button
                                                onClick={() =>
                                                    handleDelete(category.id)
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

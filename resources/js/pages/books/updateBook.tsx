import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";
import { usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface Book {
    id: number;
    title: string;
    description: string;
    category_id: number;
    stock: number;
    price: number;
    cover_photo: string;
}

interface Category {
    id: number;
    name: string;
}

export default function UpdateBook() {
    const { id } = usePage().props as any; // Get book id from props
    const [book, setBook] = useState<Book | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category_id: '',
        price: '',
        stock: '',
    });
    const [coverPhoto, setCoverPhoto] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        fetchBook();
        fetchCategories();
    }, [id]);

    const fetchBook = async () => {
        try {
            const response = await fetch(`/api/books/${id}`);
            if (!response.ok) throw new Error("Failed to fetch book data.");
            const data = await response.json();
            setBook(data);
            setFormData({
                title: data.title,
                description: data.description,
                category_id: data.category_id,
                price: data.price,
                stock: data.stock,
            });
        } catch (err: any) {
            setError(err.message);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await fetch("/api/categories");
            if (!response.ok) throw new Error("Failed to fetch categories.");
            const data = await response.json();
            setCategories(data);
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setCoverPhoto(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        const data = new FormData();
        data.append("_method", "PUT"); // Method spoofing for Laravel
        data.append("title", formData.title);
        data.append("description", formData.description);
        data.append("category_id", formData.category_id);
        data.append("price", formData.price);
        data.append("stock", formData.stock);
        if (coverPhoto) {
            data.append("cover_photo", coverPhoto);
        }

        try {
            const response = await fetch(`/api/books/${id}`, {
                method: "POST", // Use POST for FormData with method spoofing
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: data,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to update book.");
            }

            setSuccess("Book updated successfully!");
            setTimeout(() => {
                window.location.href = '/dashboard/books'; // Redirect after 2 seconds
            }, 2000);
        } catch (err: any) {
            setError(err.message);
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: "Books",
            href: '/dashboard/books',
        },
        {
            title: "Update Book",
            href: `/dashboard/books/update/${id}`,
        }
    ];

    if (!book) {
        return <AppLayout breadcrumbs={breadcrumbs}><p>Loading...</p></AppLayout>;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
                <h1 className="text-2xl font-bold mb-6">Update {book.title}</h1>

                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}
                {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">{success}</div>}

                <form onSubmit={handleSubmit} className=" w-xl">
                    <div className="mb-4">
                        <label htmlFor="title" className="block text-lg font-medium text-gray-700">Title</label>
                        <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="description" className="block text-lg font-medium text-gray-700">Description</label>
                        <textarea name="description" id="description" value={formData.description} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"></textarea>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="category_id" className="block text-lg font-medium text-gray-700">Category</label>
                        <select name="category_id" id="category_id" value={formData.category_id} onChange={handleChange} className="mt-1 block w-full rounded-md border-black shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2">
                            <option value="" className="bg-black">Select a category</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id} className="bg-black">{category.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="price" className="block text-lg font-medium text-gray-700">Price</label>
                        <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="stock" className="block text-lg font-medium text-gray-700">Stock</label>
                        <input type="number" name="stock" id="stock" value={formData.stock} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="cover_photo" className="block text-lg font-medium text-gray-700">Cover Photo (optional)</label>
                        <input type="file" name="cover_photo" id="cover_photo" onChange={handleFileChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                        {book.cover_photo && !coverPhoto && (
                            <div className="mt-2">
                                <p className="text-sm text-gray-500">Current photo:</p>
                                <img src={`/storage/${book.cover_photo}`} alt="Current cover" className="h-32 mt-1" />
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit">Update Book</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

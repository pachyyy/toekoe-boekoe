import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";
import { usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface Category {
    id: number;
    name: string;
    description: string;
}

export default function UpdateCategory() {
    const { id } = usePage().props as any;
    const [category, setCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        fetchCategory();
    }, [id]);

    const fetchCategory = async () => {
        try {
            const response = await fetch(`/api/categories/${id}`);
            if (!response.ok) throw new Error("Failed to fetch category data.");
            const data = await response.json();
            setCategory(data);
            setFormData({
                name: data.name,
                description: data.description,
            });
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch(`/api/categories/${id}`, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to update category.");
            }

            setSuccess("Category updated successfully!");
            setTimeout(() => {
                window.location.href = '/dashboard/categories';
            }, 2000);
        } catch (err: any) {
            setError(err.message);
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: "Categories",
            href: '/dashboard/categories',
        },
        {
            title: "Update Category",
            href: `/dashboard/categories/update/${id}`,
        }
    ];

    if (!category) {
        return <AppLayout breadcrumbs={breadcrumbs}><p>Loading...</p></AppLayout>;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
                <h1 className="text-2xl font-bold mb-6">Update {category.name}</h1>

                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}
                {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-4" role="alert">{success}</div>}

                <form onSubmit={handleSubmit} className="w-xl">
                    <div className="mb-4">
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea name="description" id="description" value={formData.description} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"></textarea>
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit">Update Category</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

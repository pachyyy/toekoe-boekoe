"use client";

import { useState, useEffect } from "react";

export default function AddBookModal({ onClose, onBookAdded }) {

    const initialFormData = {
        title: '',
        price: '',
        stock: '',
        category_id: '',
        description: ""
    };

    const [categories, setCategories] = useState([]);
    const [coverPhoto, setCoverPhoto] = useState(null);
    const [formData, setFormData] = useState(initialFormData);


    useEffect(() => {
        const fetchCategories = async () => {
            const response = await fetch("/api/categories");
            const data = await response.json();
            setCategories(data);
        };
        fetchCategories();
    }, []);

    const handleChange = (e) => {
        if (e.target.name === "cover_photo") {
            setCoverPhoto(e.target.files[0]);
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append("title", formData.title);
        data.append("description", formData.description);
        data.append("category_id", formData.category_id);
        data.append("price", formData.price);
        data.append("stock", formData.stock);
        if (coverPhoto) {
            data.append("cover_photo", coverPhoto);
        }

        const response = await fetch("/api/books", {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
            },
            body: data,
            credentials: 'include',
        });

        if (response.ok) {
            onBookAdded();
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/20 bg-opacity-50 flex justify-center items-center z-10">
            <div className="bg-white text-black p-8 rounded-lg w-xl">
                <h2 className="text-2xl font-bold mb-4 text-black">Add New Book</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                        <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea name="description" id="description" value={formData.description} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"></textarea>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="category_id" className="block text-sm font-medium text-gray-700">Category</label>
                        <select name="category_id" id="category_id" value={formData.category_id} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2">
                            <option value="">Select a category</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>{category.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="mb-4">
                        <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price</label>
                        <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="stock" className="block text-sm font-medium text-gray-700">Stock</label>
                        <input type="number" name="stock" id="stock" value={formData.stock} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                    </div>
                    <div className="mb-4">
                        <label htmlFor="cover_photo" className="block text-sm font-medium text-gray-700">Cover Photo</label>
                        <input type="file" name="cover_photo" id="cover_photo" onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2" />
                    </div>
                    <div className="flex justify-end">
                        <button type="button" onClick={onClose} className="mr-2 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Cancel</button>
                        <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Add Book</button>
                    </div>
                </form>
            </div>
        </div>
)}

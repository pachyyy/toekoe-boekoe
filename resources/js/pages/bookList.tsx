import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Link, usePage } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react'; // Using ShoppingCart icon for add to cart
import { useEffect, useState } from 'react';

const BOOK_IMAGE_STORAGE = '/storage'; // Assuming book cover photos are stored in Laravel's public storage

interface Book {
    id: number;
    title: string;
    description: string;
    category_id: number;
    stock: number;
    price: number;
    cover_photo: string;
}

export default function BookList() {
    const { auth } = usePage().props as any; // Access auth prop
    const [books, setBooks] = useState<Book[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>('');

    useEffect(() => {
        const handler = setTimeout(() => {
            fetchBooks(searchTerm);
        }, 300); // Debounce search input

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
    };

    const fetchBooks = async (term: string = '') => {
        try {
            const url = term ? `/api/books?search=${term}` : '/api/books';
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setBooks(data);
        } catch (err: any) {
            console.error('Failed to fetch books:', err);
            setError('Failed to fetch books.');
        }
    };

    const handleAddToCart = async (bookId: number) => {
        if (!auth.user) {
            alert('Please log in to add books to cart.');
            return;
        }

        try {
            const response = await fetch('/api/cart/items', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN':
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]',
                            ) as HTMLMetaElement
                        )?.content || '',
                },
                body: JSON.stringify({ book_id: bookId, quantity: 1 }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('Server error when adding to cart:', errorData);
                throw new Error(
                    errorData.message ||
                        errorData.error ||
                        `HTTP error! status: ${response.status}`,
                );
            }

            alert('Book added to cart successfully!');
        } catch (err: any) {
            console.error('Failed to add book to cart:', err);
            alert(
                `Failed to add book to cart: ${err.message || 'Unknown error'}`,
            );
        }
    };

    if (error) {
        return <div className="mt-4 text-center text-red-500">{error}</div>;
    }

    return (
        <>
            <div className="">
                <Navbar />
                <div className="flex flex-col justify-center items-left px-6 py-8">
                    <div className="mb-6 max-w-[40%]">
                        <input
                            type="text"
                            placeholder="Search books by title or description..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                            className="w-full rounded-md border-gray-300 p-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        />
                    </div>
                    <h1 className="mb-8 text-center text-3xl font-bold">
                        Available Books
                    </h1>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {books.map((book) => {
                            return (
                                <div
                                    key={book.id}
                                    className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-950"
                                >
                                    <div className="h-56 w-full">
                                        <Link href={`/books/show/${book.id}`}>
                                            <img
                                                className="mx-auto h-full"
                                                src={`${BOOK_IMAGE_STORAGE}/${book.cover_photo}`}
                                                alt={book.title}
                                            />
                                        </Link>
                                    </div>
                                    <div className="pt-6">
                                        <Link
                                            href={`/books/show/${book.id}`}
                                            className="text-lg leading-tight font-semibold text-gray-900 hover:underline dark:text-white"
                                        >
                                            {book.title}
                                        </Link>

                                        <div className="mt-4 flex items-center justify-between gap-2">
                                            <p className="text-sm leading-tight font-extrabold text-gray-900 dark:text-white">
                                                Rp. {book.price}
                                            </p>

                                            <Button
                                                onClick={() =>
                                                    handleAddToCart(book.id)
                                                }
                                                className="cursor-pointer text-sm"
                                            >
                                                <ShoppingCart />
                                            </Button>
                                            <Link
                                                href={`/books/show/${book.id}`}
                                                className="inline-flex items-center rounded-lg bg-indigo-700 px-3 py-2.5 text-sm font-medium text-white hover:bg-indigo-800 focus:ring-4 focus:ring-indigo-300 focus:outline-none dark:bg-indigo-600 dark:hover:bg-indigo-700 dark:focus:ring-indigo-800"
                                            >
                                                View Detail
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </>
    );
}

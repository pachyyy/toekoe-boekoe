import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { navigationMenuTriggerStyle } from '@/components/ui/navigation-menu';
import { Link, usePage } from '@inertiajs/react';

export default function Welcome() {
    const { auth } = usePage().props as any; // Access auth prop

    const handleBookListClick = (e: React.MouseEvent) => {
        if (!auth.user) {
            e.preventDefault(); // Prevent default navigation
            alert('Please log in to view the book list.');
            window.location.href = '/login'; // Redirect to login page
        }
    };

    return (
        <>
            <div className="flex min-h-screen flex-col items-center justify-center">
                <div className="fixed top-0 w-full">
                    <Navbar />
                </div>
                <div className="">
                    <div className="flex flex-col items-center justify-center">
                        <div></div>
                        <div className="container mx-auto px-8 py-4 text-center text-white">
                            <h1 className="text-5xl">
                                Welcome to ToeKoe BoeKoe
                            </h1>
                            <p className="text-xl">
                                Where you can find all of your favourite books
                            </p>
                        </div>
                        <Button >
                            <Link
                                href="/books"
                                onClick={handleBookListClick}
                            >
                                Start Shopping
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}

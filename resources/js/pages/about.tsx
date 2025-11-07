import { Navbar } from '@/components/Navbar';

export default function About() {
    return (
        <>
            <Navbar />
            <div className="flex flex-col items-center justify-center">
                <div className="container mx-auto px-4 py-8 text-white">
                    <h1 className="mb-8 text-center text-4xl font-bold">
                        About Us
                    </h1>

                    <div className="mb-8 rounded-lg p-8 shadow-md">
                        <h2 className="mb-4 text-2xl font-semibold">
                            Our Story
                        </h2>
                        <p className="leading-relaxed">
                            Welcome to Toekoe Boekoe, your number one source for
                            all things books. We're dedicated to giving you the
                            very best of literature, with a focus on quality,
                            uniqueness, and customer service.
                        </p>
                        <p className="mt-4 leading-relaxed">
                            Founded in 2023, Toekoe Boekoe has come a long way
                            from its beginnings. When we first started out, our
                            passion for books drove us to start our own
                            business.
                        </p>
                    </div>

                    <div className="rounded-lg p-8 shadow-md">
                        <h2 className="mb-4 text-2xl font-semibold">
                            Our Mission
                        </h2>
                        <p className="leading-relaxed">
                            Our mission is to connect readers with stories that
                            inspire, educate, and entertain. We believe in the
                            power of books to transform lives and build
                            communities. We strive to offer a diverse collection
                            that caters to all tastes and ages.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

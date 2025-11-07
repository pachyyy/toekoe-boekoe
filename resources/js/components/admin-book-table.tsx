// import { useReactTable } from "@tanstack/react-table";
// import { useEffect, useState } from "react";

// const columns = [
//     {

//     }
// ]

// export default function AdminBookTable() {
//     const [posts, setPosts] = useState([]);
//     const [error, setError] = useState<string | null>(null); // Add error state

//     // const handleDelete = async (id: any) => {
//     //     try {
//     //         const response = await fetch(`/api/books/${id}`, {
//     //             method: 'DELETE',
//     //             headers: {
//     //                 'Accept': 'application/json',
//     //                 'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
//     //             },
//     //             credentials: 'include',
//     //         });
//     //         if (!response.ok) {
//     //             throw new Error(`HTTP error! status: ${response.status}`);
//     //         }
//     //         fetchData();
//     //         setOpenDropdownId(null);
//     //     } catch (err) {
//     //         console.error("Failed to delete book:", err);
//     //         setError("Failed to delete book.");
//     //     }
//     // };

//     useEffect(() => {
//             fetchData();
//         }, []);

//         const fetchData = async () => {
//             try {
//                 const response = await fetch("/api/books");
//                 if (!response.ok) {
//                     throw new Error(`HTTP error! status: ${response.status}`);
//                 }
//                 const data = await response.json();
//                 setPosts(data);
//             } catch (error) {
//                 console.error("Failed to fetch books:", error);
//                 setError("Failed to fetch books.");
//             }
//         };

//         const [data, setData] = useState(posts)

//     const table = useReactTable({
//         data,
//         columns,
//     });
// }

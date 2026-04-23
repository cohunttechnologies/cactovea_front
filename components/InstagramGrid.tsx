import { Instagram } from "lucide-react";

const posts = [
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80", // Portrait woman with bag
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80", // Fashion shot
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80", // OOTD
    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&q=80", // Lifestyle
];

export default function InstagramGrid() {
    return (
        <section className="py-20 bg-background">
            <div className="container mx-auto px-4 mb-10 text-center">
                <Instagram className="w-8 h-8 mx-auto mb-4 text-primary" />
                <a href="https://www.instagram.com/cactovea" target="_blank" rel="noopener noreferrer"><h2 className="text-3xl font-serif font-bold mb-2 hover:underline">@Cactovea</h2></a>
                <p className="text-muted-foreground">Join our community of conscious creators.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
                {posts.map((src, index) => (
                    <div key={index} className="group relative aspect-square overflow-hidden bg-muted cursor-pointer">
                        <img
                            src={src}
                            alt="Instagram Post"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white font-medium tracking-widest uppercase text-sm border-2 border-white px-4 py-2">
                                View Post
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

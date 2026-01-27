import { ShieldCheck, Leaf, Globe } from "lucide-react";

export default function TrustStrip() {
    return (
        <section className="py-10 bg-secondary/30 border-b border-border">
            <div className="container mx-auto px-4 flex flex-wrap justify-center md:justify-around gap-8 text-center text-muted-foreground">

                <div className="flex items-center gap-3">
                    <Leaf className="w-6 h-6 text-primary" />
                    <span className="text-sm font-medium tracking-wide">PETA APPROVED VEGAN</span>
                </div>

                <div className="flex items-center gap-3">
                    <Globe className="w-6 h-6 text-primary" />
                    <span className="text-sm font-medium tracking-wide">SUSTAINABLY SOURCED</span>
                </div>

                <div className="flex items-center gap-3">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                    <span className="text-sm font-medium tracking-wide">1 YEAR WARRANTY</span>
                </div>

            </div>
        </section>
    );
}

import Image from "next/image";
import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";
import Link from "next/link";
import { PravahaLogo } from "@/components/PravahaLogo";

type Props = HTMLAttributes<HTMLDivElement>;

const Header = ({ className, ...props }: Props) => {
  return (
    <div
      className={cn(
        "container px-4 flex flex-col md:flex-row items-center gap-12 md:gap-16 py-16 md:py-24",
        className
      )}
      {...props}
    >
      <div className="w-full md:max-w-[520px] text-center md:text-start">
        <div className="flex items-center justify-center md:justify-start mb-6">
          <PravahaLogo size="lg" showText={true} />
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight">
          Accelerate Your Sales with{" "}
          <span className="text-indigo-500">AI-Powered</span> Intelligence
        </h1>
        
        <p className="text-lg font-medium text-muted-foreground my-6 leading-relaxed">
          Pravaha is a revolutionary tool designed to streamline the sales process by gathering customer data and generating tailored sales proposals efficiently.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 mt-8">
          <Link href="/sign-up">
            <button 
              className="px-6 py-3 rounded-xl border-2 border-foreground bg-indigo-500 text-white font-bold text-base shadow-[4px_4px_0px_#1A1A1A] hover:shadow-[2px_2px_0px_#1A1A1A] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-150"
            >
              Get Started Free
            </button>
          </Link>
          <Link href="/sign-in">
            <button 
              className="px-6 py-3 rounded-xl border-2 border-foreground bg-background text-foreground font-bold text-base shadow-[4px_4px_0px_#1A1A1A] hover:shadow-[2px_2px_0px_#1A1A1A] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-150"
            >
              Sign In
            </button>
          </Link>
        </div>
      </div>

      <div className="flex-1 flex justify-center md:justify-end w-full">
        <div className="relative w-full max-w-[600px] rounded-xl border-2 border-foreground shadow-[6px_6px_0px_#1A1A1A] overflow-hidden">
          <Image
            src="/images/hero-dashboard.jpg"
            alt="Pravaha AI Sales Dashboard"
            width={600}
            height={400}
            className="w-full h-auto object-cover"
            priority
          />
        </div>
      </div>
    </div>
  );
};

export default Header;

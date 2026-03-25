import Link from "next/link";
import { PravahaLogo } from "@/components/PravahaLogo";

const Footer = () => {
  return (
    <div className="container px-4">
      <div className="flex flex-col md:flex-row items-start justify-between gap-10 mb-16">
        <div className="w-full md:max-w-[420px]">
          <Link href="/" className="inline-block mb-6">
            <PravahaLogo size="md" showText={true} />
          </Link>
          <p className="font-medium text-black mt-2">
            Pravaha is a revolutionary tool designed to streamline the sales process by gathering customer data and generating tailored sales proposals efficiently.
          </p>
        </div>
        <div className="w-full md:max-w-[650px] flex flex-col md:flex-row justify-between gap-10">
        <div>
            <p className="text-xl font-semibold mb-[30px]">Explore</p>
            <ul className="flex flex-col gap-5 text-secondary-foreground">
              <Link href="/sign-in">
                <li>Sign In</li>
              </Link>
              <Link href="/dashboard">
              <li>Analytics</li>
              </Link>
              <Link href="/sign-up">
              <li>Sign Up</li>
              </Link>
              <Link href="/chat">
              <li>Chat</li>
              </Link>
              <Link href="/dashboard/voice">
                <li>Voice</li>
              </Link>
            </ul>
          </div>
          <div>
            <p className="text-xl font-semibold mb-[30px]">Features</p>
            <ul className="flex flex-col gap-5 text-secondary-foreground">
              <li>Voice Activation</li>
              <li>Workflow automation</li>
              <li>Interactive Engagement</li>
              <li>Data visualization</li>
              <li>Document Analysis</li>
              <li>Information Gap Analysis</li>
            </ul>
          </div>
          
        </div>
      </div>

      <p className="text-lg text-secondary-foreground p-6 text-center">
        Made with care, Team Entropy .
      </p>
    </div>
  );
};

export default Footer;

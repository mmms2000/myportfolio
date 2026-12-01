"use client";

import { ArrowDown } from "lucide-react";
import { cn } from "../lib/utils";
import { useScroll } from "../lib/useScroll";


export const HeroSection = () => {

    const {isScrolled} = useScroll(10);
  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center px-4"
    >
      <div className="container max-w-4xl mx-auto text-center z-10 scroll-3d-depart">
        <div className="space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            <span className="opacity-o animate-fade-in"> Hi, I'm </span>
            <span className="text-primary opacity-0 animate-fade-in-delay-1">
              Moses
            </span>
            <span className="text-gradient opacity-0 animate-fade-in-delay-2">
              {" "}
              Myat Min Shwe
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-2-2xl mx-auto opacity-0 animate-fade-in-delay-3 ">
            I'm Moses, a passionate full-stack developer building web products end to
            end, from the interface to the API and the database.
          </p>

          <div className="opacity-0 animate-fade-in-delay-4 pt-4"> 
            <a href="#projects" className="cosmic-button"> 
                View My Work
            </a>
          </div>
        </div>
      </div>

      <div className={cn("absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center animate-bounce",
        isScrolled? "hidden" :""
      )}> 
      <span className="text-sm text-muted-foreground mb-2"> Scroll</span>
      <ArrowDown className="h-5 w-5 text-primary"/>
      </div>
    </section>
  );
};

/** Explains the game flow to visitors. */
import { createFileRoute, Link } from "@tanstack/react-router";
import { Art } from "@/components/Art";
import { Shell } from "@/components/Shell";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/how-it-works")({
  head: () => seo("How It Works", "Unwrap Santa’s forgotten gift, send a surprise postcard and grow your own Christmas tree, alone or with friends."),
  component: () => <Shell><How /></Shell>,
});

const STEPS = [
  { art: "obj-mouse-letter", title: "Open Santa’s letter", text: "Every new player gets one forgotten present from Santa, so nobody starts with an empty tree." },
  { art: "pip", title: "Unwrap it", text: "Pull the ribbon, tear the paper and find a postcard made for you. Its ornament goes on your tree." },
  { art: "obj-desk", title: "Make a gift", text: "Write a message, design a postcard, wrap it and send it to the person you drew." },
  { art: "postbird", title: "Wait for the Post Bird", text: "Someone else is making a surprise for you. Your mailbox flag goes up when it lands." },
  { art: "house", title: "Bring friends, or do not", text: "Play the worldwide exchange alone, or start a private club with a room code." },
  { art: "st-first-gift", title: "Collect and keep", text: "Postcards live in your scrapbook, stamps mark kind deeds, and your tree keeps growing." },
];

function How() {
  return (
    <div>
      <h1 className="text-5xl leading-none font-black sm:text-7xl">How it works</h1>
      <p className="font-display mt-3 text-2xl italic">Give a little mystery. Unwrap a little magic.</p>
      <Art name="scene-parade" alt="Four little characters carrying one enormous present" className="mt-6 w-full max-w-lg" />
      <ol className="mt-8 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className={i % 2 ? "sm:mt-10" : ""}>
            <Art name={s.art} className="h-28 w-auto" />
            <p className="font-type text-primary mt-3">No. {i + 1}</p>
            <h2 className="text-2xl font-black">{s.title}</h2>
            <p className="mt-1">{s.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-red">Back to the front cover</Link>
      </div>
    </div>
  );
}

/** The two ways to send a real gift, shared by the welcome desk and gift desk. */
import { Link } from "@tanstack/react-router";
import { Art } from "@/components/Art";
import { MENU_COPY as C } from "@/content/navigation";

export function GiftPaths({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {[
        {
          to: signedIn ? "/surprises" : "/exchange",
          title: C.worldwide,
          text: C.worldwideLead,
          art: "obj-globe",
        },
        { to: "/clubs", title: C.clubs, text: C.clubsLead, art: "house" },
      ].map((path) => (
        <Link
          key={path.to}
          to={path.to}
          className="paper-sheet group flex items-start gap-4 p-5 sm:flex-col"
        >
          <Art
            name={path.art}
            className="h-16 w-16 shrink-0 object-contain transition-transform group-hover:-rotate-6 sm:h-20 sm:w-20"
          />
          <div>
            <h2 className="text-primary text-2xl font-black">{path.title}</h2>
            <p className="mt-2 text-sm leading-relaxed">{path.text}</p>
            <span className="link-ink mt-4 inline-block font-bold">
              {path.to === "/clubs" ? C.openClub : C.choosePerson}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

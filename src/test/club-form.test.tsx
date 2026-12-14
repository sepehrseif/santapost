import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ClubForm, emptyClub } from "@/components/club/ClubForm";
import { InviteLetter } from "@/components/club/InviteLetter";
import { DEFAULT_INVITE } from "@/content/club";
import { fillLetter } from "@/lib/club-rules";
import { clubInput } from "@/lib/club-schemas";

describe("club form", () => {
  it("hands the server a club it accepts, with dates in the club's time zone", () => {
    const onSubmit = vi.fn();
    render(<ClubForm initial={{ ...emptyClub("Sepehr"), timezone: "Europe/Stockholm" }} submitLabel="Create my club" busy={false} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText("Club name"), { target: { value: "The Cosy Cabin" } });
    fireEvent.change(screen.getByLabelText(/Gift budget/), { target: { value: "200" } });
    fireEvent.change(screen.getByLabelText("Currency"), { target: { value: "SEK" } });
    fireEvent.change(screen.getByLabelText(/Gift exchange/), { target: { value: "2026-12-20T18:00" } });
    fireEvent.click(screen.getByRole("button", { name: "Create my club" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const sent = onSubmit.mock.calls[0]?.[0];
    const parsed = clubInput.parse(sent);
    expect(parsed).toMatchObject({ name: "The Cosy Cabin", organizerName: "Sepehr", budget: 200, currency: "SEK", giftType: "digital", exchangeDate: "2026-12-20T17:00:00.000Z", joinDeadline: null });
  });
  it("refuses a joining deadline after the exchange", () => {
    const onSubmit = vi.fn();
    render(<ClubForm initial={{ ...emptyClub("S"), name: "Cabin", timezone: "UTC", joinDeadline: "2026-12-24T10:00", exchangeDate: "2026-12-20T10:00" }} submitLabel="Save" busy={false} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("deadline should come before");
  });
});

describe("invitation letter", () => {
  it("shows the organizer's words for this recipient", () => {
    render(<InviteLetter message={fillLetter(DEFAULT_INVITE, "Mia", "Sepehr")} clubName="The Cosy Cabin" stationery={{ paper: "cream", stamp: "st-helper", seal: "red" }} />);
    expect(screen.getByText(/Dear Mia,/)).toBeInTheDocument();
    expect(screen.getByText(/With love,\s*Sepehr/)).toBeInTheDocument();
  });
});

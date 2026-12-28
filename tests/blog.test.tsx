import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ArticleFigure } from "@/components/ui/article-figure";
import { ArticleHeader } from "@/components/ui/article-header";
import { AuthorCard } from "@/components/ui/author-card";
import { Footnotes } from "@/components/ui/footnotes";
import { GlossaryTerm } from "@/components/ui/glossary-term";
import { PostArchive } from "@/components/ui/post-archive";
import { PostCard } from "@/components/ui/post-card";
import { PullQuote } from "@/components/ui/pull-quote";
import { ReadAlong } from "@/components/ui/read-along";
import { SeriesNav } from "@/components/ui/series-nav";
import { expectReadable } from "./setup";

it("says who wrote an article, when, and how long it takes", async () => {
  render(
    <ArticleHeader
      title="Fog"
      authors={[{ name: "Ada", href: "#ada" }, { name: "Ben" }, { name: "Cem" }]}
      date="2027-05-04"
      words={1840}
      cover="/fog.jpg"
      coverAlt="Fog"
    />,
  );
  await expectReadable();
  screen.getByRole("heading", { level: 1, name: "Fog" });
  expect(document.body.textContent).toContain("Ada, Ben and Cem");
  expect(document.body.textContent).toContain("8 min read");
  expect(document.querySelector("time")!.textContent).toBe("May 4, 2027");
});

it("is one link, named by its title", async () => {
  render(<PostCard title="Fog" href="#fog" summary="Eleven mornings" image="/fog.jpg" level={2} />);
  await expectReadable();
  expect(screen.getAllByRole("link").map((each) => each.textContent)).toEqual(["Fog"]);
  screen.getByRole("heading", { level: 2 });
});

it("names the author and the links that are only icons", async () => {
  render(<AuthorCard name="Ada" links={[{ label: "Website", href: "#web", icon: <svg aria-hidden /> }]} />);
  await expectReadable();
  screen.getByRole("region", { name: "About Ada" });
  screen.getByRole("link", { name: "Website" });
});

it("gives a figure its number, caption and credit", async () => {
  render(<ArticleFigure src="/pier.jpg" alt="The pier" number="Figure 1" caption="Before" credit="Theo" />);
  await expectReadable();
  expect(document.querySelector("figcaption")!.textContent).toBe("Figure 1BeforeCredit: Theo");
});

it("quotes someone", async () => {
  render(
    <PullQuote variant="mark" by="Ada" href="#ada">
      You listen.
    </PullQuote>,
  );
  await expectReadable();
  expect(document.querySelector("blockquote")!.textContent).toBe("You listen.");
  screen.getByRole("link", { name: "Ada" });
});

it("opens a note where its mark is, and goes back to the mark from the list", async () => {
  const user = userEvent.setup();
  render(
    <Footnotes notes={["First note", "Second note"]}>
      <p>
        One [1], <em>two [2]</em> and none [9].
      </p>
    </Footnotes>,
  );
  await expectReadable();
  const mark = screen.getByRole("button", { name: "2" });
  await user.click(mark);
  expect(mark.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByRole("note", { name: "Note 2" }).textContent).toBe("Second note");
  await user.keyboard("{Escape}");
  expect(mark.getAttribute("aria-expanded")).toBe("false");
  await user.click(screen.getByRole("link", { name: "Back to where note 1 is" }));
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "1" }));
  expect(document.querySelector("p")!.textContent).not.toContain("[9]");
});

it("says what a word means", async () => {
  const user = userEvent.setup();
  render(
    <p>
      At{" "}
      <GlossaryTerm term="Slack water" meaning="No tide." href="#slack">
        slack
      </GlossaryTerm>
    </p>,
  );
  await expectReadable();
  await user.click(screen.getByRole("button", { name: "slack" }));
  const note = screen.getByRole("note", { name: "What Slack water means" });
  expect(note.textContent).toContain("No tide.");
  within(note).getByRole("link", { name: "Read more about Slack water" });
  await expectReadable();
});

it("shows the parts around this one, and all of them when asked", async () => {
  const user = userEvent.setup();
  const parts = ["a", "b", "c", "d", "e", "f"].map((id) => ({ id, title: `Part ${id}`, href: `#${id}` }));
  render(<SeriesNav most={3} current="d" read={["c"]} parts={parts} />);
  await expectReadable();
  const rows = () => within(screen.getByRole("list")).getAllByRole("listitem");
  expect(rows()).toHaveLength(3);
  expect(rows()[0].textContent).toContain("read");
  expect(document.querySelector("[aria-current=page]")!.textContent).toContain("Part d");
  expect(document.querySelector("[rel=prev]")!.getAttribute("href")).toBe("#c");
  expect(document.querySelector("[rel=next]")!.getAttribute("href")).toBe("#e");
  await user.click(screen.getByRole("button", { name: "Show all 6" }));
  expect(rows()).toHaveLength(6);
});

it("puts posts under their year, the newest first, and shows one topic", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <PostArchive
      perYear={1}
      onTagChange={change}
      posts={[
        { title: "Old", href: "#old", date: "2026-01-01", tags: ["Boats"] },
        { title: "New", href: "#new", date: "2027-06-01" },
        { title: "Newer", href: "#newer", date: "2027-07-01", tags: ["Boats"] },
      ]}
    />,
  );
  await expectReadable();
  const links = () => screen.getAllByRole("link").map((each) => each.getAttribute("href"));
  expect(links()).toEqual(["#newer", "#old"]);
  await user.click(screen.getByRole("button", { name: "1 more from 2027" }));
  expect(links()).toEqual(["#newer", "#new", "#old"]);
  await user.click(screen.getByRole("button", { name: /Boats/ }));
  expect(change).toHaveBeenLastCalledWith("Boats");
  expect(links()).toEqual(["#newer", "#old"]);
});

it("marks the sentence that is read, and goes to another one", async () => {
  const user = userEvent.setup();
  render(
    <ReadAlong
      src="/a.m4a"
      seconds={20}
      sentences={[
        { at: 0, text: "One." },
        { at: 5, text: "Two." },
        { at: 10, text: "Three.", opens: true },
      ]}
    />,
  );
  await expectReadable();
  expect(document.querySelectorAll("[data-sentence]")).toHaveLength(3);
  const sound = document.querySelector("audio")!;
  sound.currentTime = 6;
  fireEvent.timeUpdate(sound);
  expect(document.querySelector("[aria-current]")!.textContent).toBe("Two.");
  await user.click(screen.getByRole("button", { name: "Three." }));
  expect(sound.currentTime).toBe(10);
  screen.getByRole("button", { name: "Two." }).focus();
  await user.keyboard("{ArrowUp}{Enter}");
  expect(sound.currentTime).toBe(0);
});

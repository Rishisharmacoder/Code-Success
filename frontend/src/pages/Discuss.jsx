import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axiosClient from "../utils/axiosClient";
import StitchLayout from "../components/stitch/StitchLayout";
import Icon from "../components/stitch/Icon";
import { motion } from "framer-motion";
import AnimatedBackground from "../components/ui/AnimatedBackground";

const CATEGORIES = [
  "All Topics",
  "Interview Experience",
  "Compensation",
  "Study Plan",
  "General Discussion",
];

export default function Discuss() {
  const { user } = useSelector((s) => s.auth);
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("All Topics");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("new");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [postCategory, setPostCategory] = useState("General Discussion");
  const [replyText, setReplyText] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadPosts = () => {
    setLoading(true);
    const params = {};
    if (category !== "All Topics") params.category = category;
    if (search.trim()) params.search = search.trim();
    axiosClient
      .get("/discuss/posts", { params })
      .then((r) => setPosts(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
  }, [category, search]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    try {
      await axiosClient.post("/discuss/posts", {
        title: title.trim(),
        body: body.trim(),
        category: postCategory,
      });
      setTitle("");
      setBody("");
      loadPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReply = async (id) => {
    const text = replyText[id]?.trim();
    if (!text) return;
    try {
      await axiosClient.post(`/discuss/posts/${id}/reply`, { text });
      setReplyText((r) => ({ ...r, [id]: "" }));
      loadPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const upvote = async (id) => {
    try {
      await axiosClient.post(`/discuss/posts/${id}/upvote`);
      loadPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const sorted = [...posts].sort((a, b) => {
    if (sort === "top") return b.upvotes - a.upvotes;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <><AnimatedBackground />
    <StitchLayout active="discuss">
      <motion.main initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mx-auto grid w-full max-w-container-max flex-grow grid-cols-1 gap-gutter px-margin-mobile py-8 md:grid-cols-12 md:px-margin-desktop">
        <aside className="flex flex-col gap-6 md:col-span-3">
          <button
            type="button"
            onClick={() => document.getElementById("new-post-form")?.scrollIntoView({ behavior: "smooth" })}
            className="flex w-full items-center justify-center gap-2 rounded bg-primary py-3 font-body-lg text-on-primary hover:bg-primary-fixed-dim"
          >
            <Icon name="add" /> New Post
          </button>
          <div className="rounded-lg border border-outline-variant bg-surface-container p-4">
            <div className="relative">
              <Icon name="search" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search topics..."
                className="w-full rounded border border-outline-variant bg-surface-dim py-2 pl-10 pr-4 font-body-md text-on-surface input-glow"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-outline-variant bg-surface-container p-4">
            <h3 className="mb-2 font-headline-md">Categories</h3>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`flex justify-between rounded px-3 py-2 text-left transition-colors ${
                  category === c ? "bg-surface-bright font-medium text-primary" : "text-on-surface-variant hover:bg-surface-bright hover:text-on-surface"
                }`}
              >
                <span>{c}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="flex flex-col gap-4 md:col-span-9">
          <form
            id="new-post-form"
            onSubmit={handlePost}
            className="rounded-lg border border-outline-variant bg-surface-container p-6"
          >
            <h2 className="mb-4 font-headline-md">Start a discussion</h2>
            <select
              value={postCategory}
              onChange={(e) => setPostCategory(e.target.value)}
              className="mb-3 w-full rounded border border-outline-variant bg-surface py-2 px-3"
            >
              {CATEGORIES.filter((c) => c !== "All Topics").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Topic title"
              className="mb-3 w-full rounded border border-outline-variant bg-surface py-2 px-3 input-glow"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="What's on your mind?"
              rows={4}
              className="mb-3 w-full resize-y rounded border border-outline-variant bg-surface py-2 px-3 input-glow"
            />
            <button type="submit" className="rounded bg-primary px-4 py-2 font-medium text-on-primary">
              Post
            </button>
          </form>

          <div className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface-container p-2">
            <div className="flex gap-1">
              {["new", "top"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSort(s)}
                  className={`rounded px-4 py-2 font-body-md capitalize ${sort === s ? "bg-surface-bright text-on-surface" : "text-on-surface-variant"}`}
                >
                  {s === "new" ? "New" : "Top"}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-on-surface-variant">Loading discussions...</p>
          ) : sorted.length === 0 ? (
            <p className="py-12 text-center text-on-surface-variant">No discussions yet. Create the first post.</p>
          ) : (
            sorted.map((post) => (
              <article
                key={post._id}
                className="flex gap-4 rounded-lg border border-outline-variant bg-surface-container p-5 transition-colors hover:bg-surface-bright"
              >
                <div className="flex min-w-[48px] flex-col items-center gap-1">
                  <button type="button" onClick={() => upvote(post._id)} className="text-on-surface-variant hover:text-primary">
                    <Icon name="arrow_upward" />
                  </button>
                  <span className="font-code-md font-bold">{post.upvotes}</span>
                </div>
                <div className="flex-grow">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-code-sm text-on-surface-variant">
                    <span className="rounded bg-primary/10 px-2 py-0.5 text-primary">{post.category}</span>
                    <span>Posted by {post.authorName}</span>
                    <span>·</span>
                    <span>{new Date(post.createdAt).toLocaleString()}</span>
                  </div>
                  <h2 className="mb-2 font-headline-md">{post.title}</h2>
                  <p className="line-clamp-2 font-body-md text-on-surface-variant">{post.body}</p>
                  <button
                    type="button"
                    onClick={() => setExpanded(expanded === post._id ? null : post._id)}
                    className="mt-2 text-code-sm text-secondary hover:underline"
                  >
                    {post.replies?.length || 0} replies
                  </button>
                  {expanded === post._id && (
                    <div className="mt-4 space-y-3 border-t border-outline-variant pt-4">
                      {post.replies?.map((r) => (
                        <div key={r._id} className="rounded-lg bg-surface-container-high px-4 py-3">
                          <p className="mb-1 text-code-sm text-primary">{r.authorName}</p>
                          <p className="font-body-md">{r.text}</p>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <input
                          value={replyText[post._id] || ""}
                          onChange={(e) => setReplyText((s) => ({ ...s, [post._id]: e.target.value }))}
                          placeholder="Write a reply..."
                          className="flex-1 rounded border border-outline-variant bg-surface py-2 px-3 input-glow"
                        />
                        <button
                          type="button"
                          onClick={() => handleReply(post._id)}
                          className="rounded bg-secondary-container px-3 text-on-secondary-container"
                        >
                          Reply
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </motion.main>
    </StitchLayout></>
  );
}

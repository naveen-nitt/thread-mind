"use client";

import React, { useState, memo, useEffect } from "react";
import { flattenComments } from "./flattenComments";

const Comment = memo(function Comment({ comment, onReply, level = 0 }) {
  const [showReplies, setShowReplies] = useState(true);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [dots, setDots] = useState("");

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setDots((prev) => (prev.length < 3 ? prev + "." : ""));
      }, 500);
      return () => clearInterval(interval);
    } else {
      setDots("");
    }
  }, [loading]);

  const handleSummarize = async () => {
    try {
      setLoading(true);
      setError(null);
      const threadText = flattenComments(comment);

      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadText }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to summarize");
      setSummary(data.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReplySubmit = () => {
    if (!replyText.trim()) return;
    onReply(comment.id, replyText);
    setReplyText("");
    setReplying(false);
    setShowReplies(true);
  };

  return (
    <div className={`card mb-2`} style={{ marginLeft: `${level * 20}px` }}>
      <div className="card-body">
        <h6 className="card-title">{comment.author}</h6>
        <p className="card-text">{comment.text}</p>

        <div className="d-flex flex-wrap gap-2 mb-2">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowReplies(!showReplies)}
          >
            {showReplies ? "Hide Replies" : `Show ${comment.replies.length} Replies`}
          </button>
          <button className="btn btn-warning btn-sm" onClick={handleSummarize}>
            {loading ? `🤖 Summarizing${dots}` : "🤖 Summarize Thread"}
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setReplying(!replying)}
          >
            {replying ? "Cancel" : "↩ Reply"}
          </button>
        </div>

        {summary && (
          <div className="alert alert-light p-2">
            🧾 <b>Summary:</b> {summary}
          </div>
        )}

        {error && <div className="text-danger">Error: {error}</div>}

        {replying && (
          <div className="mb-2">
            <textarea
              className="form-control mb-1"
              rows={2}
              placeholder="Write a reply..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
            <button className="btn btn-success btn-sm" onClick={handleReplySubmit}>
              Submit Reply
            </button>
          </div>
        )}

        {showReplies &&
          comment.replies.length > 0 &&
          comment.replies.map((r) => (
            <Comment key={r.id} comment={r} onReply={onReply} level={level + 1} />
          ))}
      </div>
    </div>
  );
});

export default Comment;

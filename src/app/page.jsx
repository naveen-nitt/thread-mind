"use client";
import React, { useState, useEffect, useCallback } from "react";
import Comment from "./components/Comment";

const STORAGE_KEY = "nested_comments";

export default function Page() {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setComments(JSON.parse(stored));
    else
      setComments([
        {
          id: 1,
          author: "Naveen",
          text: "Welcome to a space where your voice matters — and anyone can get a quick, concise summary of what’s happening.",
          replies: [],
        },
      ]);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
  }, [comments]);

  const addReply = useCallback((parentId, replyText) => {
    const addReplyRecursively = (nodes) =>
      nodes.map((node) => {
        if (node.id === parentId) {
          const newReply = {
            id: Date.now(),
            author: "GuestUser",
            text: replyText,
            replies: [],
          };
          return { ...node, replies: [...node.replies, newReply] };
        }
        if (node.replies.length > 0) {
          return { ...node, replies: addReplyRecursively(node.replies) };
        }
        return node;
      });

    setComments((prev) => addReplyRecursively(prev));
  }, []);

  const addNewComment = () => {
    if (!newComment.trim()) return;
    const newEntry = {
      id: Date.now(),
      author: "GuestUser",
      text: newComment,
      replies: [],
    };
    setComments((prev) => [...prev, newEntry]);
    setNewComment("");
  };

  const clearAllComments = () => {
    if (confirm("Are you sure you want to clear all comments?")) {
      localStorage.removeItem(STORAGE_KEY);
      setComments([]);
    }
  };

  return (
    <div className="container my-4">
      <h2 className="text-center mb-4">💬 ThreadMind – AI that understands and summarizes threads.</h2>

      <div className="mb-3">
        <textarea
          className="form-control mb-2"
          rows={3}
          placeholder="Tell us your thought / Ideas..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <div className="d-flex gap-2">
          <button className="btn btn-success" onClick={addNewComment}>
            Post Ideas
          </button>
          <button className="btn btn-danger" onClick={clearAllComments}>
            Clear All Comments
          </button>
        </div>
      </div>

      <div>
        {comments.map((c) => (
          <Comment key={c.id} comment={c} onReply={addReply} />
        ))}
      </div>
    </div>
  );
}

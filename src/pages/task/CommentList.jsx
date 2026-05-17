import React, { useState, useEffect } from 'react';
import http from "../../http-common";
import { connect } from "react-redux";

const CommentList = ({ taskId, user }) => {
    const [comments, setComments] = useState([]);
    const [newContent, setNewContent] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editingContent, setEditingContent] = useState("");

    useEffect(() => {
        loadComments();
    }, [taskId]);

    function loadComments() {
        http.get("/comments/taskId=" + taskId)
            .then(response => {
                setComments(response.data);
            })
            .catch(e => console.log(e));
    }

    function addComment() {
        if (!newContent.trim()) return;
        const comment = {
            taskId: taskId,
            userId: user.id,
            content: newContent
        };
        http.post("/addComment", comment)
            .then(() => {
                setNewContent("");
                loadComments();
            })
            .catch(e => console.log(e));
    }

    function startEdit(comment) {
        setEditingId(comment.id);
        setEditingContent(comment.content);
    }

    function saveEdit(id) {
        http.post("/updateComment/" + id, { content: editingContent })
            .then(() => {
                setEditingId(null);
                loadComments();
            })
            .catch(e => console.log(e));
    }

    function deleteComment(id) {
        http.post("/deleteComment/" + id)
            .then(() => loadComments())
            .catch(e => console.log(e));
    }

    return (
        <div className="mt-4">
            <h5>Комментарии</h5>
            {comments.map(comment => (
                <div key={comment.id} className="border p-2 mb-2">
                    {editingId === comment.id ? (
                        <div>
                            <input
                                type="text"
                                className="form-control mb-1"
                                value={editingContent}
                                onChange={e => setEditingContent(e.target.value)}
                            />
                            <button className="btn btn-success btn-sm me-1" onClick={() => saveEdit(comment.id)}>Сохранить</button>
                            <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>Отмена</button>
                        </div>
                    ) : (
                        <div>
                            <p className="mb-1">{comment.content}</p>
                            <button className="btn btn-warning btn-sm me-1" onClick={() => startEdit(comment)}>Изменить</button>
                            <button className="btn btn-danger btn-sm" onClick={() => deleteComment(comment.id)}>Удалить</button>
                        </div>
                    )}
                </div>
            ))}
            <div className="mt-3">
                <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Напишите комментарий..."
                    value={newContent}
                    onChange={e => setNewContent(e.target.value)}
                />
                <button className="btn btn-primary" onClick={addComment}>Добавить комментарий</button>
            </div>
        </div>
    );
};

function mapStateToProps(state) {
    const { user } = state.auth;
    return { user };
}

export default connect(mapStateToProps)(CommentList);
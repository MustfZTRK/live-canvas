// Comment System for Canvas Items
export interface Comment {
    id: string;
    itemId: string;
    userId: string;
    userName: string;
    text: string;
    timestamp: string;
}

export class CommentManager {
    private comments: Map<string, Comment[]> = new Map();

    addComment(itemId: string, userId: string, userName: string, text: string): Comment {
        const comment: Comment = {
            id: crypto.randomUUID(),
            itemId,
            userId,
            userName,
            text,
            timestamp: new Date().toISOString()
        };

        const existing = this.comments.get(itemId) || [];
        existing.push(comment);
        this.comments.set(itemId, existing);

        return comment;
    }

    getComments(itemId: string): Comment[] {
        return this.comments.get(itemId) || [];
    }

    deleteComment(commentId: string): boolean {
        for (const [itemId, comments] of this.comments.entries()) {
            const index = comments.findIndex(c => c.id === commentId);
            if (index !== -1) {
                comments.splice(index, 1);
                if (comments.length === 0) {
                    this.comments.delete(itemId);
                }
                return true;
            }
        }
        return false;
    }

    getCommentCount(itemId: string): number {
        return this.getComments(itemId).length;
    }

    getAllComments(): Map<string, Comment[]> {
        return this.comments;
    }

    loadComments(data: Map<string, Comment[]>): void {
        this.comments = data;
    }
}

// Toast Notification System
export type NotificationType = "success" | "error" | "info";

export function showNotification(message: string, type: NotificationType = "info", duration: number = 3000): void {
    const toast = document.createElement("div");
    toast.className = `toast-notification ${type}`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = "slideIn 0.3s ease-out reverse";
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, duration);
}

export function showSuccess(message: string): void {
    showNotification(message, "success");
}

export function showError(message: string): void {
    showNotification(message, "error");
}

export function showInfo(message: string): void {
    showNotification(message, "info");
}

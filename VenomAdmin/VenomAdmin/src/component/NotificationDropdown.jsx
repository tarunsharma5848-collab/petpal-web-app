import React, { useState, useEffect } from "react";
import { db, auth } from "../Firebaseconfig";
import { onAuthStateChanged } from "firebase/auth";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  limit, 
  doc, 
  updateDoc,
  writeBatch
} from "firebase/firestore";

const formatRelativeTime = (timestamp) => {
  if (!timestamp) return "";
  const now = new Date();
  let date;
  if (timestamp.toDate) {
    date = timestamp.toDate();
  } else if (timestamp.seconds) {
    date = new Date(timestamp.seconds * 1000);
  } else {
    date = new Date(timestamp);
  }
  
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
};

const NotificationDropdown = ({ isAdmin = false }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let unsubscribe = () => {};

    const setupListener = (user) => {
      let q;
      if (isAdmin) {
        // Admin listens for all order type notifications
        q = query(
          collection(db, "notifications"),
          where("type", "==", "order"),
          orderBy("createdAt", "desc"),
          limit(10)
        );
      } else {
        if (!user) return;
        q = query(
          collection(db, "notifications"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc"),
          limit(10)
        );
      }

      unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedNotifications = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setNotifications(fetchedNotifications);
        setUnreadCount(fetchedNotifications.filter(n => !n.isRead).length);
      }, async (error) => {
        console.error("Firestore Notification Error:", error);
        // Fallback: If index is missing, try without orderBy to see if data exists
        if (error.code === 'failed-precondition' || error.name === 'FirebaseError') {
          console.warn("Composite index missing or error in query. Attempting fallback query without orderBy...");
          let fallbackQ;
          if (isAdmin) {
            fallbackQ = query(collection(db, "notifications"), where("type", "==", "order"), limit(10));
          } else {
            if (!user) return;
            fallbackQ = query(collection(db, "notifications"), where("userId", "==", user.uid), limit(10));
          }
          
          onSnapshot(fallbackQ, (fallbackSnapshot) => {
            const fetched = fallbackSnapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            }));
            // Sort manually in memory as a temporary fallback
            fetched.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            setNotifications(fetched);
            setUnreadCount(fetched.filter(n => !n.isRead).length);
          });
        }
      });
    };

    const authUnsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe(); // Cleanup previous listener
      setupListener(user);
    });

    return () => {
      authUnsubscribe();
      unsubscribe();
    };
  }, [isAdmin]);

  const markAsRead = async (notificationId) => {
    try {
      const docRef = doc(db, "notifications", notificationId);
      await updateDoc(docRef, { isRead: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const batch = writeBatch(db);
      notifications.forEach(n => {
        if (!n.isRead) {
          const docRef = doc(db, "notifications", n.id);
          batch.update(docRef, { isRead: true });
        }
      });
      await batch.commit();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  return (
    <div className="dropdown d-inline-block">
      <button
        type="button"
        className="btn header-item noti-icon waves-effect"
        id="page-header-notifications-dropdown"
        data-bs-toggle="dropdown"
        aria-haspopup="true"
        aria-expanded="false"
        style={{ border: "none", background: "transparent", position: "relative" }}
      >
        <i className="fa-regular fa-bell" style={{ fontSize: "20px", color: "#555" }}></i>
        {unreadCount > 0 && (
          <span className="badge bg-danger rounded-pill" style={{
            position: "absolute",
            top: "15px",
            right: "5px",
            fontSize: "10px",
            padding: "3px 6px"
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      <div
        className="dropdown-menu dropdown-menu-lg dropdown-menu-end p-0 shadow-lg"
        aria-labelledby="page-header-notifications-dropdown"
        style={{ width: "320px", borderRadius: "12px" }}
      >
        <div className="p-3 border-bottom">
          <div className="row align-items-center">
            <div className="col">
              <h6 className="m-0 font-size-16 fw-bold text-dark"> Notifications </h6>
            </div>
            <div className="col-auto">
              <button 
                className="btn btn-link btn-sm p-0 text-decoration-none font-size-12" 
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
              >
                Clear All
              </button>
            </div>
          </div>
        </div>

        <div style={{ maxHeight: "300px", overflowY: "auto" }}>
          {notifications.length === 0 ? (
            <div className="text-center p-4">
              <i className="fa-regular fa-bell-slash text-muted mb-2 d-block" style={{ fontSize: "24px" }}></i>
              <p className="text-muted mb-0 small">No notifications yet</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`text-reset notification-item d-block p-3 ${!notification.isRead ? 'bg-light' : ''}`}
                style={{ cursor: "pointer", borderBottom: "1px solid #f8f9fa" }}
                onClick={() => markAsRead(notification.id)}
              >
                <div className="d-flex align-items-start">
                  <div className="flex-shrink-0 me-3">
                    <div className={`avatar-xs rounded-circle bg-${notification.type === 'order' ? 'primary' : notification.type === 'request' ? 'success' : 'info'} text-white d-flex align-items-center justify-content-center shadow-sm`} style={{ width: "32px", height: "32px" }}>
                      <i className={`fa-solid ${notification.type === 'order' ? 'fa-cart-shopping' : notification.type === 'request' ? 'fa-paw' : 'fa-truck-pickup'} font-size-12`}></i>
                    </div>
                  </div>
                  <div className="flex-grow-1">
                    <p className="mb-1 text-dark" style={{ 
                      fontWeight: !notification.isRead ? "600" : "400", 
                      fontSize: "13.5px",
                      lineHeight: "1.4"
                    }}>
                      {notification.message}
                    </p>
                    <p className="mb-0 font-size-11 text-muted">
                      <i className="fa-regular fa-clock me-1"></i> {formatRelativeTime(notification.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="p-2 border-top d-grid">
          <button className="btn btn-sm btn-link font-size-14 text-center" style={{ textDecoration: "none", color: "#5b73e8" }}>
            View All Notifications
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationDropdown;

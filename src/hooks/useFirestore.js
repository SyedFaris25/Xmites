import { useState, useEffect } from "react";
import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  limit 
} from "firebase/firestore";
import { db } from "../config/firebase.js";
import Sentry from "../config/sentry.client.js";

// Hook to subscribe to a collection in real time
export function useCollection(collectionPath, queryConstraints = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    try {
      const colRef = collection(db, collectionPath);
      const q = queryConstraints.length > 0 
        ? query(colRef, ...queryConstraints) 
        : colRef;

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const items = [];
          snapshot.forEach((doc) => {
            items.push({ id: doc.id, ...doc.data() });
          });
          setData(items);
          setLoading(false);
          setError(null);
        },
        (err) => {
          Sentry.captureException(err);
          console.error(`Error subscribing to collection ${collectionPath}:`, err);
          setError(err);
          setLoading(false);
        }
      );

      return unsubscribe;
    } catch (err) {
      Sentry.captureException(err);
      setError(err);
      setLoading(false);
    }
  }, [collectionPath, JSON.stringify(queryConstraints)]);

  return { data, loading, error };
}

// Hook to subscribe to a single document in real time
export function useDocument(collectionPath, docId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!docId) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const docRef = doc(db, collectionPath, docId);
      const unsubscribe = onSnapshot(
        docRef,
        (snapshot) => {
          if (snapshot.exists()) {
            setData({ id: snapshot.id, ...snapshot.data() });
          } else {
            setData(null);
          }
          setLoading(false);
          setError(null);
        },
        (err) => {
          Sentry.captureException(err);
          console.error(`Error subscribing to document ${collectionPath}/${docId}:`, err);
          setError(err);
          setLoading(false);
        }
      );

      return unsubscribe;
    } catch (err) {
      Sentry.captureException(err);
      setError(err);
      setLoading(false);
    }
  }, [collectionPath, docId]);

  return { data, loading, error };
}

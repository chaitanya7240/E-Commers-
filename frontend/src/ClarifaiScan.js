// src/ClarifaiScan.js
import React, { useState } from 'react';
// Supply a server-backed classifier to enable image search.
const ClarifaiScan = ({ onResult, classify }) => {
  const [imageUrl, setImageUrl] = useState('');
  const [result, setResult] = useState(null);


  if (typeof classify !== 'function') return null;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();


    reader.onloadend = async () => {
      const base64 = reader.result.replace(/^data:image\/(png|jpg|jpeg);base64,/, '');
      try {
        const name = await classify(base64);
        if (!name) return alert('No recognizable product found.');
        setResult(name);
        onResult(name);
      } catch (err) {
        console.error(err);
        alert('Failed to analyze image.');
      }
    };


    if (file) reader.readAsDataURL(file);
  };


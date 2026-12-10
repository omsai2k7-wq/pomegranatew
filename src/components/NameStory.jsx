import React from 'react';
import { nameStory } from '../data/projectInfo.js';
import './NameStory.css';

export function NameStory() {
  return (
    <section className="name-story">
      <div className="container name-story__layout">
        <div className="name-story__visual">
          <img
            src="/pomegranate.png"
            width="911"
            height="1133"
            loading="lazy"
            alt="Split open pomegranate with deep red seeds"
            className="name-story__image"
          />
        </div>
        <div className="name-story__text">
          <h2>{nameStory.heading}</h2>
          <p>{nameStory.body}</p>
        </div>
      </div>
    </section>
  );
}

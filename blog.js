import { BLOG_POSTS } from './data.js';

/**
 * ---------------------------------------------------
 * LIST VIEW (blog.html)
 * ---------------------------------------------------
 */

function createPostCard(post) {
    const tagsHtml = post.tags.map(tag => `<span class="badge text-bg-secondary me-1">${tag}</span>`).join('');
    
    return `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 shadow-sm border-0 bg-soft-beige">
                <div class="card-body d-flex flex-column">
                    <div class="mb-2">${tagsHtml}</div>
                    <h4 class="card-title text-muted-brown fw-bold">${post.title}</h4>
                    <p class="card-text small text-muted mb-3">By ${post.author} on ${post.date}</p>
                    <p class="card-text opacity-75">${post.summary}</p>
                    <a href="post.html?slug=${post.slug}" class="btn btn-sm btn-outline-dark mt-auto align-self-start">
                        Read More &rarr;
                    </a>
                </div>
            </div>
        </div>
    `;
}

function renderBlogList() {
    const container = document.getElementById('blog-list-container');
    if (container) {
        container.innerHTML = BLOG_POSTS.map(createPostCard).join('');
    }
}


/**
 * ---------------------------------------------------
 * SINGLE POST VIEW (post.html)
 * ---------------------------------------------------
 */

function getPostSlugFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('slug');
}

function renderSinglePost() {
    const slug = getPostSlugFromUrl();
    const post = BLOG_POSTS.find(p => p.slug === slug);
    
    if (!post) {
        document.getElementById('post-content').innerHTML = '<p class="alert alert-warning text-center">Post not found. Check the URL.</p>';
        return;
    }

    // Populate SEO Meta Tags
    document.getElementById('post-page-title').textContent = `${post.title} | The Clay & Quill`;
    document.getElementById('post-page-description').setAttribute('content', post.summary);

    // Populate UI Elements
    document.getElementById('post-title-breadcrumb').textContent = post.title;
    document.getElementById('post-title').textContent = post.title;
    document.getElementById('post-author').textContent = post.author;
    document.getElementById('post-date').textContent = post.date;
    document.getElementById('post-tags').innerHTML = post.tags.map(tag => `<span class="badge text-bg-secondary me-1">${tag}</span>`).join('');
    
    // Inject Content (using innerHTML as content is pre-sanitized in JSON mock)
    // In a real application, content from user/CMS would need sanitization here.
    document.getElementById('post-content').innerHTML = post.content + `
        <blockquote>"The earth keeps silent watch while you create. Find your quiet center." - The Quill</blockquote>
    `; 
    
    // Analytics hook
    window.analytics.trackEvent('Blog', 'Post View', post.slug);
}

/**
 * ---------------------------------------------------
 * INITIALIZATION
 * ---------------------------------------------------
 */

document.addEventListener('DOMContentLoaded', () => {
    // Determine which page we are on and call the appropriate renderer
    if (document.getElementById('blog-list-container')) {
        renderBlogList();
    } else if (document.getElementById('post-content')) {
        renderSinglePost();
    }
});
# Test copy (staging)

এটা আসল site-এর (Test_SiteData) test copy। এখানে JS/design/page বদলে আগে check করো,
ঠিক হলে বদলটা আসল repo-তে তোলো। প্রশ্নের JSON এখানে নেই — একই Firebase থেকে
login করে আসে (ITQA_DATA_SOURCE='firebase')।

## আসল site থেকে যেখানে আলাদা

`js/syllabus-explorer-data.js` আর `syllabus-book.html` প্রতিটা ~9.9MB — একবারে
push করা যায় না (413)। তাই একই syllabus data ভাগ করে রাখা হয়েছে
`js/sxp-data-1.js` … `js/sxp-data-5.js`-এ, আর loader বদলানো হয়েছে:
`js/syllabus-explorer-view.js`, `js/syllabus-explorer.js`, `syllabus-book.html`।
Data হুবহু একই (মিলিয়ে যাচাই করা)। আসল repo-তে বদল তোলার সময় এই তিনটা
file-এর loader অংশটা নিও না।

## Sync

আসল site বদলালে এখানকার fileগুলো আবার copy করে এনে push করতে হবে।

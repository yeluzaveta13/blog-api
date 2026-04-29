import { Hono } from 'hono'
import auth from './modules/auth/auth.controller'
import { postsRouter } from "./modules/posts/posts.controller";
import commentsRouter from "./modules/comments/comments.controller";

import { likesRouter } from "./modules/likes/likes.controller"; 

const app = new Hono()

app.get('/test-likes', (c) => c.json({ message: "Роутинг працює!" }))
app.route('/auth', auth)
app.route('/posts', postsRouter)
app.route('/comments', commentsRouter)

app.route('/likes', likesRouter) 

export default app
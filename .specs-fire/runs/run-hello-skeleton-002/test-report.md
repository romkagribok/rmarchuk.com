# Test Report: hello-site

| Check | Result |
|---|---|
| `docker build` on the server from the working tree | image built |
| Throwaway container, `GET /` | 200, `<h1>Hello from rmarchuk.com</h1>` |
| Cleanup | test container and image removed |

Note: a macOS `tar` build context fails (`com.apple.provenance` xattr); `git archive` (the README deploy) has no xattrs.

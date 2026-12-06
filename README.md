# Cipherlab · Post-quantum encryption

[Open the course on GitHub Pages](https://khuongnguyen99.github.io/learn-post-quantum-encryption/)

Work through five sessions of about three to four minutes each. Try the activity, then answer the **Quick check** from memory before revealing the choices. If you miss it, read the hint and try again. Come back the next day and redo the check before reopening the activity.

1. **Sharing a secret.** Step through Alice and Bob’s key exchange.
2. **The quantum risk.** Pick the information that still needs protection years from now.
3. **Lattices and noise.** Change the error and watch the public point move.
4. **Hide and recover a bit.** Predict how far the decoding dial moves between 0 and 1.
5. **Send a private message.** Compare the encrypted bytes with the message Bob opens.

The small lattice and one-bit arithmetic illustrate the construction. The final session runs ML-KEM-768 and AES-256-GCM, with both peers simulated on your device. The course remembers your current session and which checks you’ve passed. Existing chapter links and saved positions still work. Message text and keys stay in memory.

If an answer still puzzles you, give your AI tutor the session title and explain how you got there. Ask for a hint or a new example.

## Run locally

Serve the repository root with any static HTTP server. For example, run the following command and open [localhost on port 8000](http://localhost:8000).

```sh
python3 -m http.server 8000
```

No build step, package installation, or external service is required. Browser cryptography works over HTTPS or localhost.

## GitHub Pages

Select **Deploy from a branch**, then **main** and **/ (root)** in the repository’s Pages settings. The app uses relative asset paths and includes a `.nojekyll` file.

## References and licenses

- [Course goals](./MISSION.md)
- [Reading guide and primary sources](./RESOURCES.md)
- [Vendored cryptography modules and licenses](./vendor/NOTICE.md)
- [DM Sans font license](./assets/FONT-LICENSE.txt)

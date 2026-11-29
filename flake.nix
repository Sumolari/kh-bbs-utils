{
  description = "Kingdom Hearts Birth By Sleep melding utility";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "aarch64-darwin"
        "aarch64-linux"
        "x86_64-linux"
      ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.nodejs_22
            pkgs.pnpm_10
            # Runs the Linux browser of the end-to-end tests.
            pkgs.podman
          ];
          # Rootless Podman on Linux needs two things that Nix cannot supply; see "Tests" in README.md.
          shellHook = pkgs.lib.optionalString pkgs.stdenv.hostPlatform.isLinux ''
            if [ ! -e /etc/containers/policy.json ] && [ ! -e "$HOME/.config/containers/policy.json" ]; then
              install -D -m 644 ${pkgs.skopeo.policy}/default-policy.json "$HOME/.config/containers/policy.json"
              echo "Podman: created $HOME/.config/containers/policy.json (accept all images)."
            fi
            if ! command -v newuidmap > /dev/null; then
              echo "Podman: newuidmap is missing. Install uidmap (Debian, Ubuntu) or shadow-utils (Fedora)." >&2
            fi
          '';
        };
      });
    };
}

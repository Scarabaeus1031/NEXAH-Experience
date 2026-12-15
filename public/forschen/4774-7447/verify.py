"""Verify the finite first-prime claims using exact divisibility and PARI/GP."""

import argparse
import json
from pathlib import Path
import subprocess

FOLDER = Path(__file__).resolve().parent
CASES = ((4774, 159), (7447, 261))


def check_composites(prefix, offset, case):
    start = prefix * 10**96
    if int(case["start"]) != start or int(case["first_prime"]) != start + offset:
        raise ValueError(f"{prefix}: inconsistent start or endpoint")

    divisors = case["divisors_by_offset"]
    residues = case["fermat_base_2_residues"]
    if len(divisors) != offset:
        raise ValueError(f"{prefix}: expected one compositeness witness per offset")
    if set(residues) != {str(index) for index, value in enumerate(divisors) if value is None}:
        raise ValueError(f"{prefix}: mismatched Fermat witness offsets")
    for index, value in enumerate(divisors):
        candidate = start + index
        if value is None:
            residue = pow(2, candidate - 1, candidate)
            if candidate % 2 == 0 or residue == 1 or residue != int(residues[str(index)]):
                raise ValueError(f"{prefix}+{index}: invalid base-2 Fermat witness")
        else:
            divisor = int(value)
            if not (1 < divisor < candidate and candidate % divisor == 0):
                raise ValueError(f"{prefix}+{index}: invalid proper divisor {divisor}")
    return offset - len(residues), len(residues)


def check_certificate(gp, prefix, offset):
    certificate = (FOLDER / f"cert-{prefix}.gp").read_text(encoding="utf-8")
    binding = f"print(c[1][1] == {prefix}*10^96 + {offset} && primecertisvalid(c));"
    if not certificate.rstrip().endswith(binding + "\n}"):
        raise ValueError(f"{prefix}: certificate endpoint check missing")
    result = subprocess.run(
        [gp, "-q", "-f"],
        input=certificate,
        text=True,
        encoding="utf-8",
        capture_output=True,
        check=True,
        timeout=120,
    )
    if result.stdout.strip() != "1" or result.stderr.strip():
        raise ValueError(f"{prefix}: GP rejected the certificate: {result.stderr.strip()}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gp", default="gp", help="PARI/GP executable")
    options = parser.parse_args()
    evidence = json.loads((FOLDER / "divisors.json").read_text(encoding="utf-8"))

    for prefix, offset in CASES:
        divisors, fermat = check_composites(prefix, offset, evidence[str(prefix)])
        check_certificate(options.gp, prefix, offset)
        print(
            f"{prefix} × 10^96: {divisors} proper divisors and {fermat} Fermat witnesses"
            f" verified, prime at +{offset}"
        )


if __name__ == "__main__":
    main()

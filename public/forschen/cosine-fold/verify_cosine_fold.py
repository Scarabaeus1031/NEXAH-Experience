from collections import Counter, defaultdict
from decimal import Decimal, localcontext


PAIRS = ((3, 5), (5, 7), (7, 11), (11, 13), (13, 17), (17, 19))


def divide_monic(dividend, divisor):
    """Return the integer quotient and remainder, coefficients low to high."""
    work = list(dividend)
    quotient = [0] * (len(work) - len(divisor) + 1)
    for offset in range(len(quotient) - 1, -1, -1):
        lead = work[offset + len(divisor) - 1]
        quotient[offset] = lead
        if lead:
            for i, value in enumerate(divisor):
                work[offset + i] -= lead * value
    return quotient, tuple(work[:len(divisor) - 1])


def verify(p, q):
    order = p * q
    # Phi_pq = (X^pq - 1)(X - 1) / ((X^p - 1)(X^q - 1)).
    numerator = [0] * (order + 2)
    denominator = [0] * (p + q + 1)
    for i, value in ((order + 1, 1), (order, -1), (1, -1), (0, 1)):
        numerator[i] = value
    for i, value in ((p + q, 1), (p, -1), (q, -1), (0, 1)):
        denominator[i] = value
    cyclotomic, remainder = divide_monic(numerator, denominator)
    assert not any(remainder) and len(cyclotomic) == (p - 1) * (q - 1) + 1

    classes = defaultdict(list)
    coordinates = {}
    p_lift = q * pow(q, -1, p)
    q_lift = p * pow(p, -1, q)
    for n in range(order):
        # 2W(n) at a primitive pq-th root of unity.
        polynomial = [0] * order
        for exponent in (q * n, -q * n, p * n, -p * n):
            polynomial[exponent % order] += 1
        _, signature = divide_monic(polynomial, cyclotomic)
        classes[signature].append(n)
        r, s = n % p, n % q
        a, b = min(r, p - r), min(s, q - s)
        assert coordinates.setdefault((a, b), signature) == signature
        sign_p = 0 if r == 0 else (1 if 2 * r < p else -1)
        sign_q = 0 if s == 0 else (1 if 2 * s < q else -1)
        assert (p_lift * a * sign_p + q_lift * b * sign_q) % order == n

    expected = {1: 1, 2: (p + q - 2) // 2, 4: (p - 1) * (q - 1) // 4}
    assert len(set(coordinates.values())) == len(coordinates) == len(classes) == (p + 1) * (q + 1) // 4
    assert Counter(map(len, classes.values())) == expected
    if (p, q) == (7, 11):
        assert classes[coordinates[3, 2]] == [24, 31, 46, 53]
    return len(classes), expected, order


def height_at_31(precision):
    """Machin's formula and the Taylor series, used only for the decimal display."""
    with localcontext() as ctx:
        ctx.prec = precision
        def atan_inverse(n):
            x = Decimal(1) / n
            term, total, k = x, x, 1
            while True:
                term *= -(x * x)
                updated = total + term / (2 * k + 1)
                if updated == total:
                    return total
                total, k = updated, k + 1

        def cosine(x):
            term = total = Decimal(1)
            k = 1
            while True:
                term *= -(x * x) / ((2 * k - 1) * (2 * k))
                updated = total + term
                if updated == total:
                    return total
                total, k = updated, k + 1

        pi = 16 * atan_inverse(5) - 4 * atan_inverse(239)
        return format(cosine(4 * pi / 11) - cosine(pi / 7), ".60f")


if __name__ == "__main__":
    for p, q in PAIRS:
        count, sizes, order = verify(p, q)
        print(f"{p} × {q}: {order} → {count} → {order}; "
              f"classes of size 1/2/4: {sizes[1]}/{sizes[2]}/{sizes[4]}; return {order}/{order}")
    height = height_at_31(85)
    assert height == height_at_31(120)
    print("W(31), rounded to 60 decimal places:", height)

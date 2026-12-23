package app

// hand はじゃんけんの手。
type hand uint8

const (
	noHand   hand = iota
	rock          // グー
	scissors      // チョキ
	paper         // パー
)

func (h hand) valid() bool { return h >= rock && h <= paper }

// outcome は勝敗。コントラクトの Outcome と同じ番号。
type outcome uint8

const (
	aWins outcome = iota + 1
	bWins
	draw
)

// judge は勝敗を決める。グー(1) → チョキ(2) → パー(3) → グー の順に、次の手に勝つ。
func judge(a, b hand) outcome {
	switch (b + 3 - a) % 3 {
	case 1:
		return aWins
	case 2:
		return bWins
	default:
		return draw
	}
}

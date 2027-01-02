// Framing is one 32-bit little endian byte length followed by UTF-8.
package main

import (
	"bufio"
	"encoding/binary"
	"io"
	"os"
	"time"
)

func main() {
	input := bufio.NewReader(os.Stdin)
	options := optionsAt(time.UnixMilli(1768478400000).UTC())
	for {
		var n uint32
		if err := binary.Read(input, binary.LittleEndian, &n); err == io.EOF {
			return
		} else if err != nil {
			panic(err)
		}
		data := make([]byte, n)
		if _, err := io.ReadFull(input, data); err != nil {
			panic(err)
		}
		svg, err := render(string(data), options)
		if err != nil {
			svg = ""
		}
		if err := binary.Write(os.Stdout, binary.LittleEndian, uint32(len(svg))); err != nil {
			panic(err)
		}
		if _, err := io.WriteString(os.Stdout, svg); err != nil {
			panic(err)
		}
	}
}

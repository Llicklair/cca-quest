# Windows' own English voice, one WAV per line of the input, with the time of every word (see draft-voice.mjs).
param([string]$In, [string]$OutDir)
Add-Type -AssemblyName System.Speech
$script:words = @()
$voice = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoiceByHints('Female', 'Adult', 0, [Globalization.CultureInfo]'en-US')
$voice.Rate = 1
$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, 'Sixteen', 'Mono')
$voice.add_SpeakProgress({ param($s, $e) $script:words += [pscustomobject]@{ at = $e.CharacterPosition; t = $e.AudioPosition.TotalSeconds } })
$i = 0
$all = foreach ($line in [IO.File]::ReadAllLines($In)) {
  $script:words = @()
  $voice.SetOutputToWaveFile((Join-Path $OutDir "$i.wav"), $format)
  $voice.Speak($line)
  $voice.SetOutputToNull()
  [pscustomobject]@{ words = @($script:words) }
  $i++
}
[IO.File]::WriteAllText((Join-Path $OutDir 'words.json'), (ConvertTo-Json @($all) -Depth 5))
$voice.Dispose()

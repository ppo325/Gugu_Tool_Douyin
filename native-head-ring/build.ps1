param([string]$Studio="C:\Program Files (x86)\Steam\steamapps\common\VTube Studio")
$ErrorActionPreference='Stop'
$managed=Join-Path $Studio 'VTube Studio_Data\Managed'
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$assemblies=@('mscorlib','System','System.Core','netstandard','Assembly-CSharp','UnityEngine','UnityEngine.CoreModule','UnityEngine.ImageConversionModule','UnityEngine.JSONSerializeModule','UnityEngine.SpriteShapeModule','UnityEngine.VideoModule')
$refs=foreach($name in $assemblies){ $file=Join-Path $managed "$name.dll"; if(Test-Path -LiteralPath $file){"/reference:$file"} }
$plugin=Join-Path $PSScriptRoot 'GuguHeadRing.dll'
& $compiler /nologo /noconfig /nostdlib /target:library /optimize+ /utf8output "/out:$plugin" $refs "/reference:$Studio\BepInEx\core\BepInEx.dll" "$PSScriptRoot\GuguHeadRing.cs"
if($LASTEXITCODE){throw 'Head ring build failed'}
Get-Item -LiteralPath $plugin | Select-Object FullName,Length

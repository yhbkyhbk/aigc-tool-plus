using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;

internal static class Launcher
{
    private static int Main(string[] args)
    {
        Console.OutputEncoding = Encoding.UTF8;
        string root = AppDomain.CurrentDomain.BaseDirectory;
        string runtime = Path.Combine(root, "runtime", "python.exe");
        string app = Path.Combine(root, "app");
        bool unattended = args.Contains("--smoke-test") || args.Contains("--no-browser");
        if (args.Any(a => a != "--smoke-test" && a != "--no-browser" && a != "--help"))
        {
            Console.Error.WriteLine("Supported options: --no-browser, --smoke-test, --help.");
            return 2;
        }
        try
        {
            var start = new ProcessStartInfo(runtime, "-E -s -X utf8 -B launch.py " + String.Join(" ", args))
            {
                WorkingDirectory = app,
                UseShellExecute = false
            };
            // Python receives Ctrl+C in the same console and shuts down its services.
            Console.CancelKeyPress += delegate(object sender, ConsoleCancelEventArgs e) { e.Cancel = true; };
            using (var child = Process.Start(start))
            {
                child.WaitForExit();
                if (child.ExitCode != 0 && !unattended)
                    Pause();
                return child.ExitCode;
            }
        }
        catch (Exception e)
        {
            Console.Error.WriteLine("无法启动。请完整解压测试包后再运行。");
            Console.Error.WriteLine(e.Message);
            if (!unattended)
                Pause();
            return 1;
        }
    }

    private static void Pause()
    {
        if (Console.IsInputRedirected)
            return;
        Console.WriteLine("按 Enter 关闭此窗口。");
        Console.ReadLine();
    }
}
